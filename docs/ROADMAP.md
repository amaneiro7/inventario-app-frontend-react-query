# Roadmap — Portal `srvsoporte`

> [!NOTE]
> Actualizado al **31 de diciembre de 2026** con el estado real del repositorio, métricas de calidad y próximas oportunidades de mejora.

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
- **Fase 7 — Modularización FSD completada:**
  - **Prioridad 1 (`src/features/device-import/`):** modularización completa de `ImportApplyReport`, `ConfirmApplyStep`, `ResolveDependenciesStep`, `UploadPreviewStep`, `ImportAliasesTab`, `ErrorsSheetModal`, `DeviceImportWizard` y `DeviceImportWorkspace` con hooks/helpers dedicados, Design System (`Table*`, `Tabs`, `BasicStatCard`, `IconButton`, `Typography`, `FloatingSelect`, `Input`) y pruebas unitarias (`importReportHelpers.test.ts`, `confirmApplyHelpers.test.ts`, `importAliasesHelpers.test.ts`).
  - **Prioridad 2 (`src/features/todo-management/`):** extracción de `useTodoFormModal`, `useTodoDetailModal`, `useTodoBulkModal`, `useTodoWorkspace`, helpers y suite de pruebas (`todoHelpers.test.ts`).
  - **Prioridad 3:** modularización de `TicketCreateFormStep`, `Sidebar`, `CatalogTabPanels`, `InventoryAuditDashboard`, `SoftwareAssignmentsPanel` y `ComputerTable`.

- **Fase 8 — Pulido UX, Rendimiento y Cobertura E2E (completada):**
  - **Scrollbars y Sidebar:** estilizado fino de scrollbars globales/sidebar y conservación de la variante azul institucional en `Sidebar` (descartada variante clara).
  - **Auditoría de bundles (`vite build`):** `file-saver` cargado dinámicamente (`import('file-saver')`), removido `FileSaver.min` de los preloads iniciales y chunks pesados (`vendor-charts`, `SignatureGenerator`, `DeviceImport`, `Tickets`, `vendor-maps`, `driver.js`) en lazy loading.
  - **Cobertura E2E con Playwright:** añadidos [tickets-portal-and-console.spec.ts](e2e/tickets-portal-and-console.spec.ts) (Portal, Helpdesk N1, Técnico Resolutor, Coordinador/Aprobador y conflicto 409) y [device-import.spec.ts](e2e/device-import.spec.ts) (Wizard 3 pasos, Hoja Errores, alias, bloqueo `NEEDS_REVIEW` y control por permisos), sumados a `todos-and-scope.spec.ts` y los specs base.

---

## Próximas Fases

---

- **Fase 9 — Nuevas Funcionalidades (completada):**
  - **Descarga PNG transparente en Generador de Firmas:** soporte opcional de formato `png` con fondo transparente (esquinas exteriores transparentes con píldora y borde blanco) en `SignatureGenerator`.
  - **Exportación e Impresión/PDF en Auditoría de Inventario, Consola de Tickets y Dashboard SLA:** unificación de `auditRules.ts` sobre `exportToCsv.ts` y nueva utilidad compartida `printTableReport` + `TablePrintReportButton` para imprimir o guardar como PDF sin dependencias externas de bundle.
- **Fase 10 — Cumplimiento Antivirus, Seguridad, A11y y Design System (completada / pendiente integración menor):**
  - **Cumplimiento Antivirus (Opción C):** nueva pestaña **Pendientes de Antivirus** (`PendingAntivirusPanel`) con asignación en 1 clic, filtro y alertas `[Antivirus]` en `/todos`, sección `security_compliance` en `/settings` con selectores de Unidad y Software, y cobertura de pruebas DOM/a11y.
  - **Seguridad, Accesibilidad y Lighthouse:** cabeceras HTTP de seguridad y `gzip` de `woff2` en `nginx/nginx.conf`, `rel="noopener noreferrer"` en enlaces externos, `:focus-visible`, `prefers-reduced-motion`, skip-links `#main-content` en `PublicLayout` / `Portal`, y meta `theme-color` en `index.html`.
  - **Design System Showcase (`/design-system`):** ruta lazy accesible en `DEV` o para Admin (`PERMISSIONS.ADMIN.CLEAR_CACHE`).
  - **Usuarios (`reactivate`):** soporte de `resetPassword?: boolean` en `PATCH /users/reactivate` con checkbox en el modal de confirmación.
  - **Monitoreo Pausado (`MonitoringDisabledBanner`):** aviso conectado a `GET /api/v1/settings/monitoring-status` en `MonitoringDevice` y `MonitoringLocation` (accesible con permisos de monitoreo, sin requerir `settings:read-list`, y enlace a `/settings` para Admin).
  - **Ubicaciones (`LocationTable`):** ordenamiento ampliado por `cityId`, `stateId`, `regionId` y `administrativeRegionId` en selector y cabecera de tabla.
  - **Validación integral:** `pnpm lint` (0 warnings/errors), `pnpm test` (suite completa), `pnpm build` y `pnpm test:e2e` (16/16 specs Playwright) aprobados.

---

## Fases Opcionales

### Fase Opcional / Legacy — SharePoint On-Premise BFF

Mantener únicamente si sigue siendo necesario consultar histórico legacy de SharePoint desde `srvsoporte`.

```mermaid
flowchart LR
    UI["Frontend srvsoporte"] -->|"REST JSON liviano"| BFF["Backend Express"]
    BFF -->|"NTLM / lectura"| SP["SharePoint On-Premise"]
    BFF <--> Cache["Caché / BD"]
```

- PoC de conectividad y autenticación NTLM/AD → Proxy BFF `/api/tickets` → Conexión con `/legacy-tickets`.
