# Carola — Herramienta de Gestión de Cafetería

Mono-repo con frontend (React + Vite) y backend (Node.js + Express + Prisma) para gestionar recetas, costos e ingredientes de la cafetería.

## Estructura

```
carola/
├── frontend/   → React + Vite + Tailwind CSS
├── backend/    → Node.js + Express + Prisma
└── mockups/    → Prototipos visuales HTML
```

## Requisitos

- Node.js 18+
- PostgreSQL

## Instalación

### Backend
```bash
cd backend
cp .env.example .env
# Edita .env con tu DATABASE_URL
npm install
npx prisma migrate dev --name init
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Deploy en Railway

Cada carpeta se despliega como un servicio independiente en Railway.
La base de datos PostgreSQL se provee como servicio adicional de Railway.
