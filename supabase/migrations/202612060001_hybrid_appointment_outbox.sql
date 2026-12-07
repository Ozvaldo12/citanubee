begin;

-- Cada mutación de una cita genera un evento durable para sincronizar Firestore.
create or replace function public.enqueue_appointment_outbox()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  appointment_record public.appointments;
begin
  appointment_record := case when tg_op = 'DELETE' then old else new end;

  insert into public.integration_outbox (
    appointment_id,
    event_type,
    payload
  )
  values (
    appointment_record.id,
    lower(tg_op),
    to_jsonb(appointment_record)
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function public.enqueue_appointment_outbox() from public;

-- Evita duplicar el trigger si el esquema original ya lo instaló.
do $$
begin
  if not exists (
    select 1
    from pg_trigger trigger_row
    join pg_proc function_row on function_row.oid = trigger_row.tgfoid
    where trigger_row.tgrelid = 'public.appointments'::regclass
      and not trigger_row.tgisinternal
      and function_row.proname = 'enqueue_appointment_outbox'
  ) then
    create trigger appointments_enqueue_outbox
    after insert or update or delete on public.appointments
    for each row execute function public.enqueue_appointment_outbox();
  end if;
end;
$$;

commit;
