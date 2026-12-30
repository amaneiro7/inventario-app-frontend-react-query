# Roadmap — Portal `srvsoporte`

> [!NOTE]
> Actualizado al **30 de diciembre de 2026** con el estado real del repositorio, métricas de calidad y próximas oportunidades de mejora.

---

## Completado

- **Relaciones padre/periféricos en equipos y envíos:**
  - Vinculación de periféricos desde `FormDevice` y trazabilidad en `assets-labels`.
  - Sugerencia y agregado en lote de periféricos vinculados desde `FormShipment` (`DeviceTransferList`).
- **Formatos imprimibles oficiales BNC:**
  - *Control de Instalación de Equipos*, *Traslado de Activos* y *Análisis de Capacidad* en `/support-formats`, con hoja de estilos compatible con CSP estricto (`printFormats.css`).
  - Exportación limpia del Generador de Firmas en JPG sin esquinas negras (fondo blanco sólido).
- **Actualización de plataforma y DevOps:**
  - Migración a **React Router v7** (`7.18.8`) y actualización atómica de filtros en `useHookFilter`.
  - Versionado semiautomático con `release-it` + `@release-it/conventional-changelog`.
  - Plantilla `.env.example` y soporte de compilación QA (`pnpm build:qa`, `.env.qa` en `.gitignore`/`.dockerignore` y `ARG BUILD_MODE` en `Dockerfile` / `docker-compose.yml`).
- **Design System unificado, navegación GLPI y modo oscuro:**
  - Tokens semánticos para modo claro/oscuro, `ThemeProvider` / `useTheme`, y adaptación de `Header` a modo claro.
  - Eliminación completa de la barra de navegación legacy y del feature flag `VITE_NAV_LAYOUT`.
  - Unificación de campos compactos con label flotante, `TabsNav`, `CollapsableBoxWrapper`, `ListTotalBadge` y `ListHeaderActions`.
  - Corrección de layout para usuarios `PORTAL` en herramientas públicas (`PublicLayout` con enlace *"Volver al Portal"*) y permisos en rutas de navegación (`/support-formats`, `/list/catalogs`, `/form`).
- **Productividad y tablas:**
  - **Command Palette Global** (`Ctrl + K` / `Cmd + K`) con búsqueda de tickets en vivo y acciones rápidas (`467609e2`).
  - **Centro de notificaciones in-app en `Header`** (`19a5f4d5`).
  - **Preservación de `?tab=`** al limpiar o aplicar filtros guardados (`308655db`).
  - **Vistas guardadas (`SavedFiltersBar`), deep-link de creación y exportación CSV** en Consola de Tickets, Dashboard SLA (`370bfe13`) y Tareas `/todos` (`d9d92596`).
  - **Redimensionamiento manual de columnas estilo Excel** con persistencia en `localStorage`.
  - **Selección múltiple (`DeviceBulkActionsBar`)** en las 5 categorías de activos.
  - **Divisor redimensionable** en Organigrama (`/organization`) y Explorador por Ubicaciones (`/explorer/locations`).
- **Administración, seguridad y UX:**
  - **Permisos intuitivos (`access-control`)**: catálogo semántico en español, selector visual agrupado por módulos, protección contra duplicados y vista previa de acceso efectivo (`ea9d4996`).
  - **Limpieza selectiva de caché (`admin`)**: catálogo por módulos/grupos con selección múltiple, búsqueda, patrón manual avanzado y acción global (`*`) con confirmación en `FormClearCache` (`e3ee3e0e`).
- **Módulos operativos, Dashboards y Onboarding:**
  - **Mesa de Ayuda / Tickets (`VITE_ENABLE_TICKETS_MODULE`)**: Portal de Empleados (`/portal`), Consola operativa, Catálogo, Enrutamiento, Dashboard SLA/CSAT/FCR, `allowSelfClaim`, permisos Helpdesk N1 y **modularización FSD completa** de `src/features/tickets/ui/` (`0` warnings/errors).
  - **Tareas y Pendientes (`/todos`)**: tareas privadas/equipo/asignadas, checklist, subtareas y lotes masivos (equipos con placeholders `{{...}}` con nota explicativa y vista previa en vivo + Excel).
  - **Importación Masiva (`/imports/devices`)**, **Auditoría de Inventario (`/audit`)**, **Software y Licencias (`/software`)**, **Base de Conocimiento (`/knowledge-base`)**, **Catálogos (`/list/catalogs`)** y **Tour de Onboarding (`driver.js`)**.
  - **4 Dashboards conectados**: Software y Licencias, Base de Conocimiento, Uptime Global (con `targetLabel`) y Dashboard Logístico (`/dashboard/shipments`).
- **Calidad y pruebas (Fase 6 cerrada):**
  - `oxlint`: **0 warnings y 0 errors** en `2,184` archivos.
  - Vitest configurado con `pool: 'vmThreads'` para `jsdom`.
  - Pruebas unitarias/DOM con Vitest (incluyendo `permissionMetadata.test.ts` y `cacheCatalog.test.ts`) y **5** specs E2E en Playwright.
  - Paginación y espaciado mejorados en `access-control` → *Grupos de permisos* (con soporte de `meta.*` y `totalPages`).

---

## Próximas Fases

### Fase 7 — Modularización FSD de componentes grandes restantes

Ordenado por tamaño real actual en `src/`:

- **Prioridad 1 — `src/features/device-import/ui/`:**
  - `ImportApplyReport.tsx` (**879 líneas**) — el archivo `.tsx` más grande del proyecto.
  - `ConfirmApplyStep.tsx` (**594 líneas**).
  - `ResolveDependenciesStep.tsx` (**387 líneas**).
  - `UploadPreviewStep.tsx` (**340 líneas**).
  - `ImportAliasesTab.tsx` (**332 líneas**).
  - `DeviceImportWizard.tsx` (**330 líneas**).
- **Prioridad 2 — `src/features/todo-management/ui/` (+ tests):**
  - `TodoFormModal.tsx` (360), `TodoDetailModal.tsx` (356), `TodoWorkspace.tsx` (342), `TodoBulkModal.tsx` (316).
  - Actualmente `src/features/todo-management/` no tiene archivos de test propios.
- **Prioridad 3 — Componentes ~370–430 líneas:**
  - `TicketCreateFormStep.tsx` (432), `Sidebar.tsx` (399), `CatalogTabPanels.tsx` (397), `InventoryAuditDashboard.tsx` (391), `SoftwareAssignmentsPanel.tsx` (378), `ComputerTable.tsx` (376).

---

### Fase 8 — Pulido UX, Rendimiento y Cobertura E2E

- **Auditoría de bundles (`vite build`):** revisar el peso de chunks iniciales para `/login` y `/portal` (mantener lazy loading óptimo y sin arrastre innecesario de librerías de gráficos/mapas).
- **Ampliar E2E con Playwright:** cubrir flujos críticos de extremo a extremo (Portal → Crear ticket, Consola → Asignar/Resolver, Tareas masivas, Importación masiva).
- **Variante clara opcional para `Sidebar`:** evaluar si se desea acompañar al `Header` ya adaptado a modo claro.

---

### Fase 9 — Nuevas Funcionalidades (Backlog de Valor)

- **Exportación en Auditoría de Inventario** (y evaluar soporte adicional Excel/PDF además de CSV en Consola de Tickets y Dashboard SLA).
- **Descarga PNG transparente opcional en Generador de Firmas:** como alternativa al JPG actual para clientes de correo en modo oscuro.

---

### Fase Opcional / Legacy — SharePoint On-Premise BFF

Mantener únicamente si sigue siendo necesario consultar histórico legacy de SharePoint desde `srvsoporte`.

```mermaid
flowchart LR
    UI["Frontend srvsoporte"] -->|"REST JSON liviano"| BFF["Backend Express"]
    BFF -->|"NTLM / lectura"| SP["SharePoint On-Premise"]
    BFF <--> Cache["Caché / BD"]
```

- PoC de conectividad y autenticación NTLM/AD → Proxy BFF `/api/tickets` → Conexión con `/legacy-tickets`.
