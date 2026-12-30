---
trigger: always_on
description: Contexto arquitectónico, convenciones UI/UX, comandos de verificación y reglas de trabajo del frontend srvsoporte.
---

# Contexto del Proyecto — Frontend `srvsoporte`

## Idioma y comunicación
- Responder siempre en **español** y de forma concisa.
- Usar **Conventional Commits en español** (`feat(...)`, `fix(...)`, `refactor(...)`, `chore(...)`, `docs(...)`).

## Stack principal
- **React 19.3**, **TypeScript 7.1**, **Vite 8.4**, **React Router v7 (`7.18.8`)**.
- **Tailwind CSS 4**, **Radix UI**, **Lucide React**, **Sonner**.
- **TanStack Query v5**, **Zustand v5**, **Axios**, **Recharts**, **driver.js**.
- **Calidad y pruebas:** `oxlint`, **Vitest 5** (`pool: 'vmThreads'`), **Playwright**, **pnpm** (`packageManager: pnpm@12.31.0`).

## Arquitectura
- **Feature-Sliced Design (FSD)** bajo `src/`: `app`, `pages`, `widgets`, `features`, `entities`, `shared`.
- Mantener componentes modulares y responsabilidades separadas: lógica de estado/negocio en hooks o funciones puras y componentes de UI enfocados en presentación.

## Convenciones UI y Design System
- **Modo claro y modo oscuro:** usar tokens semánticos (`bg-background`, `text-foreground`, `border-border`, `bg-card`, `text-muted-foreground`, etc.) y evitar colores fijos de modo claro sin variante `dark:`.
- **Rutas públicas y rol `PORTAL`:** mantener siempre en `PublicLayout` sin mostrar navegación administrativa.
- **Formularios y listados unificados:** conservar inputs/combobox compactos con label flotante; usar `TabsNav`, `CollapsableBoxWrapper`, `ListTotalBadge` y `ListHeaderActions` en cabeceras de listas.
- **Filtros por URL:** preservar el query param `?tab=` al limpiar o aplicar filtros guardados.
- **Navegación:** barra de navegación GLPI única (no reintroducir navegación legacy ni el flag `VITE_NAV_LAYOUT`).
- **Módulos de administración y seguridad:**
  - Permisos semánticos centralizados en `src/shared/config/permissionMetadata.ts`.
  - Catálogo de limpieza de caché en `src/entities/admin/domain/cacheCatalog.ts`.

## Verificación obligatoria antes de commit
- `npx tsc -b --noEmit` (debe terminar con código `0`).
- `pnpm lint` o `npx oxlint <archivos> --quiet` (`0 warnings` y `0 errors`).
- `npx vitest run <tests afectados>` (o `pnpm test` para la suite completa).
- **Windows PowerShell 5.1:** no usar `&&`; encadenar comandos con `; if ($LASTEXITCODE -eq 0) { ... }`.

## Continuidad entre equipos
- Al iniciar una nueva conversación (por ejemplo, al cambiar entre trabajo y casa), leer `docs/ROADMAP.md` y revisar `git log -n 10 --oneline` para retomar exactamente desde el último estado del proyecto.
