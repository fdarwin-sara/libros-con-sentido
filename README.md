# Libros con Sentido

Web institucional en Angular y Angular Material, con una API en NestJS. El boletín utiliza SQLite para desarrollo local y PostgreSQL en producción.

## Desarrollo local

Requiere Node.js 24. Ejecuta `npm ci` desde la raíz. Abre dos terminales:

| Terminal | Comando |
| --- | --- |
| API | `npm run api` |
| Web | `npm start` |

Abre http://127.0.0.1:4200. Angular reenvía `/api` a localhost:3000. `npm run build` compila web y API. Las salidas son `dist/web/browser` y `dist/api`.

## Estructura

- `src/app/components` contiene la interfaz. `models` contiene los tipos, `services` gestiona las llamadas HTTP y `content` reúne el contenido institucional editable en código.
- `server/newsletter` contiene el controlador HTTP, el DTO de validación, el servicio, la entidad de suscripción y el repositorio. El repositorio selecciona PostgreSQL si existe `DATABASE_URL` y SQLite para desarrollo local.
- `supabase/migrations` contiene el esquema privado del boletín.
- `public` guarda los recursos estáticos. El logo actual proviene del perfil público de la ONG. Para usar otra versión aprobada, guarda el PNG en esta carpeta y asigna su nombre a `logo` en `src/app/content/organization.ts`.

## Despliegue recomendado

Para una primera versión institucional, usa **GitHub + Render + Supabase**. NestJS puede servir web y API desde un mismo dominio.

1. Crea un repositorio en GitHub y sube el proyecto con su lockfile. Mantén `.env`, `data` y los CSV exportados fuera del repositorio.
2. Crea un proyecto Supabase. Ejecuta la migración de `supabase/migrations` desde SQL Editor. Obtén la cadena de **Connect → Session pooler** y reemplaza la contraseña con su valor codificado para URL. Guarda la cadena solo en el entorno del backend, sin parámetros SSL. Si el proveedor requiere un certificado CA, configúralo mediante `DATABASE_CA_PATH`.
3. Crea un **Web Service** en Render con runtime Node 24 y conecta el repositorio. Usa los siguientes valores.

| Ajuste | Valor |
| --- | --- |
| Build Command | `npm ci --include=dev && npm run build` |
| Start Command | `node dist/api/main.js` |
| Health Check Path | `/api/health` |
| `HOST` | `0.0.0.0` |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Cadena del pooler de Supabase |
| `STATIC_DIRECTORY` | `dist/web/browser` |
| `TRUST_PROXY_HOPS` | `1` para el servicio de Render detrás de su proxy |
| `NEWSLETTER_ENABLED` | `true` después de aprobar el aviso de privacidad y definir las bajas |

Render asigna `PORT`. PostgreSQL se exige en producción. Los registros SQLite locales permanecen en `data/newsletter.sqlite`. No se trasladan automáticamente.

## Alternativa con Vercel

Si quieres que la web tenga su propio despliegue, crea un proyecto Angular en Vercel conectado al mismo repo. Usa Node 24, `npm run build:web` y salida `dist/web/browser`. En Render ejecuta `npm ci --include=dev && npm run build:api` y omite `STATIC_DIRECTORY`.

Cuando exista la URL real de Render, agrega un `vercel.json` en la raíz con este contenido y sustituye el host de ejemplo:

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://TU-SERVICIO.onrender.com/api/:path*"
    }
  ]
}
```

Con el proxy de Vercel, el límite antispam de NestJS puede quedar agrupado por IP del proxy. Verifica los encabezados y el comportamiento del límite en el entorno real antes de abrir el boletín.

## Boletín y contenido pendiente

- El formulario guarda el correo, la fecha y la versión de consentimiento. En producción, habilítalo con `NEWSLETTER_ENABLED=true` después de incorporar el aviso de privacidad con `privacyPolicy` en el contenido.
- `npm run --silent newsletter:export` escribe un CSV en stdout. Lee SQLite en local o PostgreSQL cuando se configura `DATABASE_URL`. Importa el CSV al proveedor de campañas cuando la ONG tenga un mecanismo de baja definido.
- Confirma el logo en archivo, el contacto oficial, la convocatoria vigente y los datos de impacto. El registro de voluntariado enlaza al formulario que confirme la organización.
