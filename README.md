# Therapy

PWA para un consultorio de fisioterapia: pacientes, historia clínica, escalas, seguimiento y mensajes por WhatsApp. Funciona en el teléfono y en la laptop.

- **Plan del producto:** [`PLAN_PROYECTO.md`](PLAN_PROYECTO.md)
- **Sistema de diseño:** [`docs/design/DESIGN_SYSTEM.md`](docs/design/DESIGN_SYSTEM.md)

## Stack

| Parte | Tecnología |
|---|---|
| Frontend | Vue 3, TypeScript, Vite, Vuetify 4, Pinia, Vue Router, TanStack Query, vite-plugin-pwa |
| Backend | Django 5.2, Django REST Framework, drf-spectacular, django-simple-history |
| Base de datos | SQLite en desarrollo, PostgreSQL en producción (`DATABASE_URL`) |
| Herramientas | `uv` (Python), `npm` (Node 22) |

## Estructura

```
Therapy/
├─ PLAN_PROYECTO.md          plan del producto y decisiones
├─ docs/
│  ├─ design/                sistema de diseño, paletas de inspiración y referencia de estilo
│  └─ referencias/           formato de historia clínica en papel
├─ backend/                  API Django
│  ├─ config/settings/       base · dev · test · prod
│  └─ apps/                  core · accounts · patients · catalogs · clinical
│                            scales · appointments · exercises · messaging
└─ frontend/                 PWA Vue
   └─ src/
      ├─ api/                cliente HTTP, tipos y queries
      ├─ layouts/            AppShell (barra inferior en el teléfono, menú lateral en la laptop)
      ├─ views/              Hoy, Pacientes, Ficha, Agenda, Escalas, Ajustes, Login
      ├─ components/         BrandMark, PatientQuickCreate…
      ├─ theme/tokens.ts     fuente única de color
      └─ styles/main.css     tipografía, radios y sombras
```

## Desarrollo local

Se necesitan **Python 3.12+ con [uv](https://docs.astral.sh/uv/)** y **Node 22+**.

### 1. Backend (puerto 8010)

```bash
cd backend
uv sync                                   # instala dependencias en .venv
cp .env.example .env                      # opcional
uv run python manage.py migrate
uv run python manage.py seed_demo         # usuario fisio / consultorio-demo y 5 pacientes ficticios
uv run python manage.py runserver 127.0.0.1:8010
```

- Admin: http://127.0.0.1:8010/admin/ (el usuario demo es staff)
- Documentación de la API: http://127.0.0.1:8010/api/docs/

### 2. Frontend (puerto 5180)

```bash
cd frontend
npm install
npm run dev
```

Abre http://localhost:5180. Vite reenvía `/api` y `/admin` al backend, así que la cookie de sesión funciona sin CORS.

> Se usan los puertos **5180 y 8010** porque 5173 y 8000 ya los ocupan otros proyectos en esta máquina. Se cambian con `VITE_BACKEND_URL` y en `vite.config.ts`.

### Probar en el teléfono

Con el teléfono en la misma red Wi-Fi, ejecuta `npm run dev -- --host` y abre la IP de la laptop en el puerto 5180. Para **instalar** la PWA hace falta HTTPS, así que eso se prueba ya desplegada.

## Pruebas y calidad

```bash
cd backend && uv run pytest && uv run ruff check . && uv run ruff format --check .
cd frontend && npm run typecheck && npm run build
```

## Notas

- **Datos de salud:** nunca subas `.env`, `db.sqlite3` ni respaldos al repositorio (ya están en `.gitignore`).
- **Folio:** se asigna solo (`FT-2026-0001`). El prefijo se cambia con `PATIENT_FOLIO_PREFIX`.
- **Íconos PWA:** se generan al compilar a partir de `frontend/public/logo.svg`.
