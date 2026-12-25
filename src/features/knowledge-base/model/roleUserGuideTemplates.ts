export interface RoleUserGuideTemplate {
	id: 'tecnico' | 'coordinador' | 'administrador'
	roleLabel: string
	title: string
	summary: string
	content: string
}

export const ROLE_USER_GUIDE_TEMPLATES: readonly RoleUserGuideTemplate[] = [
	{
		id: 'tecnico',
		roleLabel: 'Técnico de Soporte',
		title: 'Guía Rápida de Usuario — Técnico de Soporte',
		summary:
			'Consulta de inventario, uso de filtros guardados, fichas técnicas, tareas To-Do y Base de Conocimiento.',
		content: `# Guía Rápida — Técnico de Soporte

## 1. Navegación y búsqueda rápida
- Usa la **barra lateral izquierda** para cambiar entre módulos según tus permisos.
- Presiona **Ctrl + K** para buscar equipos por serial, navegar a una ruta o abrir pantallas de soporte sin usar el ratón.
- Haz clic en el botón **?** (esquina superior derecha) para iniciar una guía interactiva paso a paso en la pantalla actual.

## 2. Consulta de equipos y vistas guardadas
- En **Listas de Equipos** puedes cambiar entre Computación, Monitores, Impresoras, Impresoras Financieras y Partes.
- Aplica filtros frecuentes (ubicación, estatus, modelo, unidad) y guárdalos en la barra **Vistas** para reutilizarlos con un clic.
- Desde la ficha de detalle de cada equipo revisa características técnicas, periféricos vinculados, software asignado, tareas pendientes e historial.

## 3. Gestión de tareas (To-Do)
- **Tareas privadas:** solo tú puedes verlas, editarlas o comentarlas (cifradas por usuario).
- **Cola de equipo:** si ves una tarea sin responsable dentro de tu unidad, pulsa **Tomar tarea** para asignártela e iniciarla.
- Usa el **checklist** y los **comentarios** para documentar los avances antes de marcar la tarea como completada.

## 4. Base de Conocimiento
- Consulta **Manuales** y **Errores Conocidos** para aplicar resoluciones verificadas ante incidentes frecuentes.`
	},
	{
		id: 'coordinador',
		roleLabel: 'Coordinador de Unidad',
		title: 'Guía Rápida de Usuario — Coordinador de Unidad',
		summary:
			'Gestión de colas de equipo, lotes masivos To-Do (máx. 300 tareas), alcance jerárquico y cumplimiento de software.',
		content: `# Guía Rápida — Coordinador de Unidad

## 1. Alcance jerárquico en To-Do
- Puedes crear y gestionar tareas o lotes únicamente dentro de **tu unidad y sus sub-unidades descendientes** (según la jerarquía del Organigrama).
- Al asignar responsables o cargar la columna \`responsable\` en Excel, solo se admiten usuarios de tu propia estructura o auto-asignación.
- Las tareas vinculadas a equipos respetan tu política **ABAC** (\`allowedCategoryIds\`): puedes operar sobre equipos de cualquier agencia siempre que su categoría esté permitida.

## 2. Lotes masivos (equipos o Excel)
- En **To-Do → Lotes Masivos**, pulsa **Nuevo lote masivo**.
- **Por equipos seleccionados:** admite hasta **300 equipos por lote** y soporta placeholders \`{{serial}}\`, \`{{activo}}\`, \`{{computerName}}\` y \`{{locationName}}\`.
- **Importar desde Excel (.xlsx):** máximo **300 filas**. Columnas soportadas: \`titulo\` (obligatoria), \`descripcion\`, \`serial\`, \`activo\`, \`computerName\`, \`prioridad\`, \`fechaLimite\` y \`responsable\`.

## 3. Seguimiento y cumplimiento de software
- Revisa el avance porcentual de cada lote en la pestaña **Lotes Masivos**.
- En la ficha de cada equipo, verifica la tarjeta **Software y Licencias Asignadas** para detectar software estándar faltante y aplicarlo según tus permisos.
- Usa el **Organigrama Empresarial** para consultar cargos (ordenados por jerarquía) y personal de tu área.`
	},
	{
		id: 'administrador',
		roleLabel: 'Administrador del Sistema',
		title: 'Guía Rápida de Usuario — Administrador',
		summary:
			'Administración de usuarios, grupos de permisos, políticas ABAC, perfiles estándar de software y auditoría.',
		content: `# Guía Rápida — Administrador del Sistema

## 1. Control de acceso (RBAC y ABAC)
- Gestiona **Grupos de Permisos** asegurando la separación entre \`hard-drive-capacities:read-list\` y \`operating-systems:read-list\`.
- Configura **Políticas de Acceso** con \`allowedCategoryIds\` para limitar las categorías de dispositivos visibles/editables por rol (o \`null\` para acceso total).
- Controla permisos críticos como \`devices:edit-immutable-fields\`, \`employees:edit-immutable-fields\` y \`todos:create-bulk\`.

## 2. Perfiles Estándar de Software
- En **Software → Perfiles Estándar**, define paquetes base globales o asociados a **Cargos** y **Categorías**.
- Verifica en las fichas de dispositivos el estado de cumplimiento (\`compliance\`) y el consumo de puestos de licencias.

## 3. Auditoría e Historial polimórfico
- Usa **Listas → Historial** para auditar cambios sobre Dispositivos, Empleados, Usuarios, Software, Perfiles de Software, Tareas (no privadas), Manuales, Errores Conocidos, Envíos, Políticas y Sistemas Operativos.
- Revisa las entradas de tipo **DELETE** (marcadas como eliminadas) mediante los snapshots conservados en \`targetEntity\`.

## 4. Documentación viva
- Crea y publica manuales con tipo **Guía de Usuario** (\`USER_GUIDE\`) en Markdown o PDF desde la **Base de Conocimiento**.`
	}
]
