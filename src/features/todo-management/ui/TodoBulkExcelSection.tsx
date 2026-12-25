import { MAX_TODO_BULK_ITEMS } from '@/entities/todo/domain/todo.types'

interface TodoBulkExcelSectionProps {
	onFileChange: (file: File | null) => void
}

export function TodoBulkExcelSection({ onFileChange }: TodoBulkExcelSectionProps) {
	return (
		<div className="border-border/70 bg-muted/20 space-y-2 rounded-xl border p-3">
			<label
				htmlFor="todo-bulk-excel-file"
				className="text-foreground block text-xs font-semibold"
			>
				Archivo Excel (.xlsx) *
			</label>
			<input
				id="todo-bulk-excel-file"
				type="file"
				accept=".xlsx,.xls"
				onChange={event => {
					const file = event.target.files?.[0] ?? null
					onFileChange(file)
				}}
				className="text-foreground file:bg-azul block w-full text-xs file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
			/>
			<div className="text-muted-foreground space-y-1 text-[11px]">
				<p>
					Columnas soportadas: <code>titulo</code> / <code>title</code> /{' '}
					<code>tarea</code> (obligatoria), <code>descripcion</code>, <code>serial</code>,{' '}
					<code>activo</code>, <code>computerName</code>, <code>prioridad</code>,{' '}
					<code>fechaLimite</code> y <code>responsable</code>.
				</p>
				<p>
					<strong>Límite y restricciones:</strong> máximo{' '}
					<strong>{MAX_TODO_BULK_ITEMS} filas (tareas)</strong> por archivo{' '}
					<code>.xlsx</code>. La columna <code>responsable</code> solo acepta usuarios de
					tu misma estructura de unidad (o auto-asignación), y los equipos referenciados
					deben pertenecer a categorías permitidas por tu política ABAC (de lo contrario
					el servidor responderá 403/400).
				</p>
			</div>
		</div>
	)
}
