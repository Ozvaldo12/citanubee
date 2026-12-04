# CitaNube

Sistema de citas para barbería construido con Next.js 16, TypeScript, Tailwind y Supabase.

## Estado de integraciones

- Supabase Auth: login, registro, confirmación por correo, recuperación y cambio de contraseña.
- Supabase PostgreSQL: perfiles, servicios, equipo, citas y outbox.
- RLS: políticas por rol preparadas en `supabase/migrations/202611270001_citanube_auth_rls.sql`.
- Firebase: notificaciones e historial de actividad continúan pendientes.

La aplicación usa únicamente la clave **publishable** en el navegador. No necesita ni debe exponer una clave `service_role` o secret.

## Configuración

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Copia `.env.example` como `.env.local` y configura:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu-clave-publicable
   ```

3. Ejecuta la migración RLS desde el SQL Editor de Supabase o con Supabase CLI.

4. Inicia el proyecto:

   ```bash
   npm run dev
   ```

   Abre [http://localhost:3000](http://localhost:3000).

## Primer administrador

Todos los registros públicos se crean correctamente con rol `client`. Después de registrar y confirmar la primera cuenta administrativa, asígnale el rol desde el SQL Editor:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'correo-del-admin@dominio.com');
```

Para un barbero, usa el rol `staff` y crea su fila relacionada:

```sql
update public.profiles
set role = 'staff'
where id = (select id from auth.users where email = 'barbero@dominio.com');

insert into public.staff (profile_id)
select id from auth.users where email = 'barbero@dominio.com'
on conflict (profile_id) do nothing;
```

Después asigna servicios en `staff_services` y horarios en `working_hours`.

## Rutas

- Públicas: `/`, `/login`, `/registro`, `/recuperar`, `/actualizar-contrasena`.
- Cliente: `/cliente`, `/cliente/reservar`, `/cliente/citas`, `/cliente/notificaciones`, `/cliente/perfil`.
- Empleado: `/empleado`, `/empleado/citas`, `/empleado/horario`.
- Administración: `/admin`, `/admin/citas`, `/admin/servicios`, `/admin/empleados`, `/admin/horarios`, `/admin/actividad`.

Las rutas privadas comprueban la sesión y el rol en servidor. El selector de rol demostrativo fue eliminado.

## Seguridad

- RLS permanece habilitado en las siete tablas.
- Los clientes solo leen sus citas y únicamente pueden cancelarlas mediante una función controlada.
- Los empleados solo ven sus citas asignadas y pueden confirmarlas o completarlas.
- Los administradores gestionan el catálogo, el equipo, los horarios y todas las citas.
- Los usuarios no pueden cambiar su propio rol desde el frontend.
- El directorio de barberos expone nombre y servicios, nunca teléfonos ni correos.
- El outbox no acepta escrituras directas del navegador.

## Verificación

```bash
npm run typecheck
npm run lint
npm run build
```

## Archivos principales

- `src/lib/supabase/client.ts`: cliente para componentes interactivos.
- `src/lib/supabase/server.ts`: cliente SSR con cookies.
- `src/lib/supabase/auth.ts`: sesión, perfil y autorización por rol.
- `src/proxy.ts`: renovación segura de sesiones.
- `src/components/providers/demo-provider.tsx`: adaptador de datos en vivo (mantiene el nombre para no reconstruir las pantallas).
- `src/types/database.ts`: tipos de la base existente.
- `supabase/migrations/202611270001_citanube_auth_rls.sql`: permisos, políticas y funciones.
