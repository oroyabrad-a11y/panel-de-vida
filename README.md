# Panel de Vida

Una sola página con tu agenda de Google Calendar, los correos de Gmail que importan, tus tareas y alertas que cruzan todo. Cada mañana te manda un resumen por correo.

Uso personal: solo entra el correo de `ALLOWED_EMAIL`. Cualquier otra cuenta ve "Acceso denegado".

**Stack:** Next.js 15 (App Router) + TypeScript · Tailwind CSS 4 + componentes estilo shadcn/ui · Supabase (Postgres, Auth, RLS) · Google Calendar API y Gmail API (solo lectura) · Anthropic API · Resend · Vercel Cron.

---

## Qué hace cada sección

| Sección | Cómo funciona |
|---|---|
| **Hoy en una línea** | Frase calculada (sin IA): eventos y reuniones de hoy, horas libres y la tarea más importante. |
| **Agenda** | Línea de tiempo del día con hora, título, duración y botón "Unirse" si hay videollamada. Marca eventos que se cruzan y los que tienen menos de 15 min de separación. Los huecos de más de 45 min aparecen como "Tiempo disponible". Selector para los próximos 7 días. |
| **Correos** | Hilos de la bandeja de las últimas 48 h cuyo último mensaje no es tuyo, más los de remitentes prioritarios (7 días). Claude recibe solo asunto, remitente y fragmento, y clasifica en `responder_hoy` o `informativo` (solo se muestra el conteo). `esperando_respuesta` se calcula sin IA: tú mandaste el último mensaje hace más de 3 días. Todo se guarda en `email_classifications` y un hilo solo se reclasifica si le llega un mensaje nuevo. |
| **Tareas** | Vencidas, hoy, próximos 3 días y sin fecha. Crear en una línea ("pagar luz el viernes"), editar, cambiar estado, marcar hecha y borrar. |
| **Alertas cruzadas** | Correos con una fecha que no está en el calendario · reuniones de hoy sin enlace ni descripción · tareas de hoy sin tiempo libre suficiente (calcula ~45 min por tarea) · días con más de 6 h de reuniones. |
| **Salud y comidas** | Lo que te toca hoy: sesión de gym (Push, Pull, Legs A, Hombros y brazos, Legs B + core) con metas de carga y cuidado de muñeca, menú base de meal prep con calorías y proteína, rutina diaria y enlace a la app **Mi Plan · Comida y Gym** (`/mi-plan`). Los datos están en `lib/salud.ts` y el plan completo en [`docs/plan-salud.md`](docs/plan-salud.md). También sale en el resumen matutino. |
| **Conexiones** | Estado de Google, última sincronización y botón Reconectar. |

"Reunión" = evento con 2 o más invitados o con videollamada. Así tus bloques personales (gym, estudio) no cuentan como reuniones.

### Resumen matutino
`/api/cron/daily-brief` junta agenda, correos, tareas y alertas y le pide a Claude: 3 prioridades con motivo, agenda resumida, hasta 5 correos para responder hoy, alertas y una sugerencia si el día está sobrecargado (menos de 90 s de lectura). Lo guarda en `daily_briefs` y te lo manda con Resend. Si el cron se dispara dos veces el mismo día, no repite. El botón **Enviar resumen ahora** genera y manda uno en el momento.

`vercel.json` lo programa a las `0 9 * * *` (09:00 UTC = **4:00 am en Lima**). En el plan gratis (Hobby) Vercel puede ejecutarlo en cualquier minuto de esa hora, así que llega entre 4:00 y 4:59, antes de tu turno de las 5:30. Para otra hora: hora local + 5 = hora UTC.

### Seguridad
- Solo scopes `calendar.readonly` y `gmail.readonly`: la app **no puede** enviar, borrar ni modificar correos ni eventos.
- El refresh token de Google se guarda cifrado con AES-256-GCM (`TOKEN_ENCRYPTION_KEY`) y nunca llega al navegador.
- RLS activado en las 4 tablas: cada fila solo es visible para su `user_id`. El cron usa la service role key solo en el servidor y filtra siempre por tu `user_id`.
- La app `/mi-plan` y su API `/api/foto` son públicas (la usan varios perfiles); la API exige `APP_CODE` y limita 15 fotos por minuto por IP.
- `CRON_SECRET` se valida en cada llamada al cron (comparación en tiempo constante).
- Todas las llaves van en variables de entorno; `.env*` está en `.gitignore`.

### Por qué la app de Google queda en modo "Testing"
Los scopes de Gmail son "restringidos": para que cualquiera pueda usarlos, Google exige verificar la app y una auditoría de seguridad externa (CASA), que es cara y tarda semanas. Para una app de una sola persona no vale la pena. En modo Testing la puedes usar tú (y hasta 100 usuarios de prueba) sin verificación.

El costo: **en modo Testing, Google vence el refresh token a los 7 días**. Cuando pase, la sección Conexiones dirá "Desconectado" y basta con darle **Reconectar** (unos segundos). El resumen de ese día saldrá sin agenda ni correos hasta que reconectes.

---

## Configuración (lo que tienes que hacer tú)

### 1. Supabase
1. Crea un proyecto en [supabase.com](https://supabase.com) (región São Paulo es la más cercana a Lima).
2. **SQL Editor** → pega y ejecuta `supabase/migrations/0001_tablas.sql` y luego `0002_rls.sql`. (Con la CLI: `supabase link` y `supabase db push`.)
3. **Project Settings → API**: copia `URL`, `anon key` y `service_role key`.
4. **Authentication → URL Configuration**:
   - Site URL: `https://TU-APP.vercel.app`
   - Redirect URLs: `https://TU-APP.vercel.app/auth/callback` y `http://localhost:3000/auth/callback`
5. **Authentication → Sign In / Providers → Google**: actívalo y pega el Client ID y Client Secret de Google (paso 2). Copia el "Callback URL" que te muestra (`https://xxxx.supabase.co/auth/v1/callback`).

### 2. Google Cloud
1. En [console.cloud.google.com](https://console.cloud.google.com) crea un proyecto "Panel de Vida".
2. **APIs & Services → Library**: activa **Google Calendar API** y **Gmail API**.
3. **Google Auth Platform → Branding / Audience** (pantalla de consentimiento): tipo **External**, estado **Testing**, y en **Test users** agrega `oroyabrad@gmail.com`.
4. **Data Access**: agrega los scopes `.../auth/calendar.readonly` y `.../auth/gmail.readonly`.
5. **Clients → Create client → Web application**. En **Authorized redirect URIs** agrega:
   - `https://xxxx.supabase.co/auth/v1/callback` (el de Supabase, para el login)
   - `https://TU-APP.vercel.app/api/google/callback` (para conectar Calendar y Gmail)
   - `http://localhost:3000/api/google/callback` (desarrollo)
6. Copia el Client ID y el Client Secret.

### 3. Anthropic y Resend
- [console.anthropic.com](https://console.anthropic.com) → API Keys. La API se cobra aparte de tu suscripción de Claude; con este uso son unos centavos al día.
- [resend.com](https://resend.com) → regístrate **con oroyabrad@gmail.com** y crea una API key. Sin dominio propio, Resend solo deja mandar desde `onboarding@resend.dev` al correo de tu cuenta, que es justo lo que se necesita. Si luego verificas `giory.pe`, cambia `RESEND_FROM`.

### 4. GitHub y Vercel
1. Sube este código a un repo de GitHub (ej. `panel-de-vida`, privado).
2. En [vercel.com](https://vercel.com) → **Add New → Project** → importa el repo. Framework: Next.js (se detecta solo).
3. En **Settings → Environment Variables** carga todas las variables de abajo (entorno Production) y haz **Redeploy**.
4. El cron aparece en **Settings → Cron Jobs**. Vercel le manda `Authorization: Bearer $CRON_SECRET` automáticamente.

### Variables de entorno

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (secreta) |
| `ALLOWED_EMAIL` | `oroyabrad@gmail.com` |
| `OWNER_USER_ID` | opcional: tu uuid en Supabase → Authentication → Users |
| `GOOGLE_CLIENT_ID` | del paso 2 |
| `GOOGLE_CLIENT_SECRET` | del paso 2 |
| `GOOGLE_REDIRECT_URI` | `https://TU-APP.vercel.app/api/google/callback` |
| `TOKEN_ENCRYPTION_KEY` | `openssl rand -base64 32` (si lo cambias, tendrás que reconectar Google) |
| `ANTHROPIC_API_KEY` | tu API key |
| `ANTHROPIC_MODEL` | opcional, por defecto `claude-sonnet-5-5` |
| `APP_CODE` | código que pide la Foto IA de la app `/mi-plan` (sin él, la Foto IA no funciona) |
| `MODELO_IA` | opcional, modelo de la Foto IA; por defecto `claude-opus-5-5` |
| `RESEND_API_KEY` | tu API key |
| `RESEND_FROM` | `Panel de Vida <onboarding@resend.dev>` |
| `BRIEF_TO` | `oroyabrad@gmail.com` |
| `CRON_SECRET` | `openssl rand -hex 32` |
| `APP_TIMEZONE` | `America/Lima` |
| `PRIORITY_SENDERS` | correos o dominios separados por comas, ej. `@upc.edu.pe,@upc.pe,@wetalk.pe,@giory.pe` |
| `DIA_INICIO` / `DIA_FIN` | opcional, jornada para calcular tiempo libre (por defecto `06:00` y `22:00`) |

Si no tienes `openssl`, en cualquier navegador abre la consola y corre `btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))`.

---

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # y rellena los valores
npm run dev                  # http://localhost:3000
npm run typecheck && npm run build
```

Para probar el cron en local:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/daily-brief
```

## Primer uso
1. Entra a la app y haz login con Google (`oroyabrad@gmail.com`).
2. En **Conexiones**, dale **Conectar** y acepta los permisos de Calendar y Gmail (marca todas las casillas). Como la app está en Testing, Google mostrará "Google no verificó esta app": dale **Continuar**.
3. Crea una tarea de prueba, por ejemplo "pagar luz el viernes".
4. Dale **Enviar resumen ahora** y revisa tu correo.

## Estructura

```
app/                  páginas y rutas API (login, callback, google, tareas, alertas, brief, cron)
components/ui/        botones, tarjetas, inputs (estilo shadcn/ui, paleta neutra)
components/panel/     una componente por sección
lib/google/           OAuth con renovación del access token, Calendar y Gmail (solo GET)
lib/agenda.ts         conflictos, eventos pegados, huecos libres
lib/correos.ts        clasificación con caché
lib/tareas.ts         tareas y parseo en lenguaje natural
lib/alertas.ts        alertas cruzadas y "hoy en una línea"
lib/brief.ts          resumen matutino y envío
supabase/migrations/  tablas y RLS
```
