# CitaNube

Sistema de citas para barbería construido con Next.js 16, TypeScript, Tailwind y Supabase.

## Estado de integraciones

- Supabase Auth: login, registro directo de clientes, alta administrativa de empleados, recuperación y cambio de contraseña.
- Supabase PostgreSQL: perfiles, servicios, equipo, citas y outbox.
- RLS: políticas por rol preparadas en `supabase/migrations/202611270001_citanube_auth_rls.sql`.
- Firebase: notificaciones e historial de actividad sincronizados automáticamente mediante `appointment_id`.
- CRUD híbrido: altas, cambios de estado y eliminaciones de citas impactan Supabase y Firestore.

La clave **publishable** es la única credencial expuesta al navegador. La clave secreta se usa exclusivamente en Route Handlers del servidor para crear cuentas confirmadas y asignar roles protegidos; nunca debe llevar el prefijo `NEXT_PUBLIC_` ni subirse a Git.

## Configuración

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Copia `.env.example` como `.env.local` y configura:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu-clave-publicable
   SUPABASE_SERVICE_ROLE_KEY=tu-clave-secreta-del-servidor
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. Ejecuta las migraciones de `supabase/migrations` desde el SQL Editor de Supabase o con Supabase CLI.

4. Publica `firebase/firestore.rules` con Firebase CLI. El navegador queda sin acceso directo; los Route Handlers validan sesión y rol antes de utilizar la cuenta de servicio.

5. Inicia el proyecto:

   ```bash
   npm run dev
   ```

   Abre [http://localhost:3000](http://localhost:3000).

## Primer administrador

Todos los registros públicos se crean confirmados con rol `client`, sin enviar correo. Después de registrar la primera cuenta administrativa, asígnale el rol desde el SQL Editor:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'correo-del-admin@dominio.com');
```

Los empleados se crean desde `/admin/empleados`. El servidor confirma la cuenta, asigna `app_metadata.role = staff`, sincroniza `profiles.role`, crea la fila de `staff` y asocia sus servicios sin enviar correos.

## Rutas

- Públicas: `/`, `/login`, `/registro`, `/recuperar`, `/actualizar-contrasena`.
- Cliente: `/cliente`, `/cliente/reservar`, `/cliente/citas`, `/cliente/notificaciones`, `/cliente/perfil`.
- Empleado: `/empleado`, `/empleado/citas`, `/empleado/notificaciones`, `/empleado/horario`.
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
- Las reglas de Firestore bloquean el acceso del SDK cliente; solo el backend autenticado usa IAM.
- Las notificaciones contienen `appointment_snapshot`, `channels`, `delivery` y arreglos de destinatarios para aprovechar el modelo documental.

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
