begin;

-- Helpers centralizados: evitan repetir consultas de rol dentro de cada política.
create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p where p.id = auth.uid()
$$;

create or replace function public.current_staff_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select s.id from public.staff s where s.profile_id = auth.uid() and s.active limit 1
$$;

revoke all on function public.current_role() from public;
revoke all on function public.current_staff_id() from public;
grant execute on function public.current_role() to anon, authenticated;
grant execute on function public.current_staff_id() to authenticated;

-- El alta de Auth crea el perfil y conserva únicamente metadatos permitidos.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), 'Usuario'),
    nullif(btrim(new.raw_user_meta_data ->> 'phone'), ''),
    'client'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- El trigger de outbox debe poder escribir aunque el usuario no tenga acceso directo al outbox.
alter function public.enqueue_appointment_outbox() security definer;

-- Directorio público limitado: nunca expone teléfonos ni correos.
create or replace function public.get_staff_directory(include_inactive boolean default false)
returns table (
  id uuid,
  profile_id uuid,
  full_name text,
  active boolean,
  service_ids uuid[]
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.profile_id, p.full_name, s.active,
         coalesce(array_agg(ss.service_id) filter (where ss.service_id is not null), '{}'::uuid[])
  from public.staff s
  join public.profiles p on p.id = s.profile_id
  left join public.staff_services ss on ss.staff_id = s.id
  where s.active or (include_inactive and public.current_role() = 'admin')
  group by s.id, s.profile_id, p.full_name, s.active
  order by p.full_name
$$;

revoke all on function public.get_staff_directory(boolean) from public;
grant execute on function public.get_staff_directory(boolean) to anon, authenticated;

-- Todos los cambios de estado pasan por esta función para impedir escalación de privilegios.
create or replace function public.update_appointment_status(
  p_appointment_id uuid,
  p_status text
)
returns public.appointments
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.appointments;
  actor_role text := public.current_role();
begin
  if p_status not in ('scheduled', 'confirmed', 'completed', 'cancelled') then
    raise exception 'Estado de cita no válido';
  end if;

  select * into target from public.appointments where id = p_appointment_id;
  if not found then raise exception 'Cita no encontrada'; end if;

  if actor_role = 'client' then
    if target.client_id <> auth.uid() or p_status <> 'cancelled' then
      raise exception 'El cliente solo puede cancelar sus propias citas';
    end if;
  elsif actor_role = 'staff' then
    if target.staff_id <> public.current_staff_id() or p_status not in ('confirmed', 'completed') then
      raise exception 'El empleado no puede aplicar ese cambio';
    end if;
  elsif actor_role <> 'admin' then
    raise exception 'Sin permisos para cambiar la cita';
  end if;

  update public.appointments
     set status = p_status, last_changed_by = auth.uid()
   where id = p_appointment_id
   returning * into target;
  return target;
end;
$$;

revoke all on function public.update_appointment_status(uuid, text) from public;
grant execute on function public.update_appointment_status(uuid, text) to authenticated;

-- Privilegios de tabla mínimos. RLS decide qué filas puede usar cada rol.
revoke all on table public.profiles, public.services, public.staff, public.staff_services,
  public.working_hours, public.appointments, public.integration_outbox from anon, authenticated;

grant select on public.services, public.staff, public.staff_services, public.working_hours to anon, authenticated;
grant insert, update, delete on public.services, public.staff, public.staff_services, public.working_hours to authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
grant select on public.appointments to authenticated;
grant insert (client_id, staff_id, service_id, start_at, end_at, status, notes, last_changed_by) on public.appointments to authenticated;
grant select on public.integration_outbox to authenticated;

-- Reemplazo idempotente de políticas.
drop policy if exists services_read on public.services;
drop policy if exists services_admin_insert on public.services;
drop policy if exists services_admin_update on public.services;
drop policy if exists services_admin_delete on public.services;
create policy services_read on public.services for select to anon, authenticated using (active or public.current_role() = 'admin');
create policy services_admin_insert on public.services for insert to authenticated with check (public.current_role() = 'admin');
create policy services_admin_update on public.services for update to authenticated using (public.current_role() = 'admin') with check (public.current_role() = 'admin');
create policy services_admin_delete on public.services for delete to authenticated using (public.current_role() = 'admin');

drop policy if exists profiles_read on public.profiles;
drop policy if exists profiles_update on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (
  id = auth.uid()
  or public.current_role() = 'admin'
  or exists (
    select 1 from public.appointments a
    where a.client_id = profiles.id and a.staff_id = public.current_staff_id()
  )
);
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.current_role() = 'admin')
  with check (id = auth.uid() or public.current_role() = 'admin');

drop policy if exists staff_read on public.staff;
drop policy if exists staff_admin_insert on public.staff;
drop policy if exists staff_admin_update on public.staff;
drop policy if exists staff_admin_delete on public.staff;
create policy staff_read on public.staff for select to anon, authenticated using (active or public.current_role() = 'admin');
create policy staff_admin_insert on public.staff for insert to authenticated with check (public.current_role() = 'admin');
create policy staff_admin_update on public.staff for update to authenticated using (public.current_role() = 'admin') with check (public.current_role() = 'admin');
create policy staff_admin_delete on public.staff for delete to authenticated using (public.current_role() = 'admin');

drop policy if exists staff_services_read on public.staff_services;
drop policy if exists staff_services_admin_insert on public.staff_services;
drop policy if exists staff_services_admin_update on public.staff_services;
drop policy if exists staff_services_admin_delete on public.staff_services;
create policy staff_services_read on public.staff_services for select to anon, authenticated using (
  exists (select 1 from public.staff s where s.id = staff_services.staff_id and (s.active or public.current_role() = 'admin'))
);
create policy staff_services_admin_insert on public.staff_services for insert to authenticated with check (public.current_role() = 'admin');
create policy staff_services_admin_update on public.staff_services for update to authenticated using (public.current_role() = 'admin') with check (public.current_role() = 'admin');
create policy staff_services_admin_delete on public.staff_services for delete to authenticated using (public.current_role() = 'admin');

drop policy if exists working_hours_read on public.working_hours;
drop policy if exists working_hours_admin_insert on public.working_hours;
drop policy if exists working_hours_admin_update on public.working_hours;
drop policy if exists working_hours_admin_delete on public.working_hours;
create policy working_hours_read on public.working_hours for select to anon, authenticated using (
  exists (select 1 from public.staff s where s.id = working_hours.staff_id and (s.active or public.current_role() = 'admin'))
);
create policy working_hours_admin_insert on public.working_hours for insert to authenticated with check (public.current_role() = 'admin');
create policy working_hours_admin_update on public.working_hours for update to authenticated using (public.current_role() = 'admin') with check (public.current_role() = 'admin');
create policy working_hours_admin_delete on public.working_hours for delete to authenticated using (public.current_role() = 'admin');

drop policy if exists appointments_read on public.appointments;
drop policy if exists appointments_insert on public.appointments;
create policy appointments_read on public.appointments for select to authenticated using (
  client_id = auth.uid()
  or staff_id = public.current_staff_id()
  or public.current_role() = 'admin'
);
create policy appointments_insert on public.appointments for insert to authenticated with check (
  (client_id = auth.uid() and status = 'scheduled' and coalesce(last_changed_by, auth.uid()) = auth.uid())
  or public.current_role() = 'admin'
);

drop policy if exists outbox_admin_read on public.integration_outbox;
create policy outbox_admin_read on public.integration_outbox for select to authenticated using (public.current_role() = 'admin');

commit;
