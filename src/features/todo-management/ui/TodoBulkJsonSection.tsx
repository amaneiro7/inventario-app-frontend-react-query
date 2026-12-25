import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import {
	BULK_TEMPLATE_PLACEHOLDERS,
	MAX_TODO_BULK_ITEMS,
	type BulkTodoFormValues
} from '@/entities/todo/domain/todo.types'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'

interface TodoBulkJsonSectionProps {
	formValues: BulkTodoFormValues
	allowedCategoryIds: string[] | null
	isAtDeviceLimit: boolean
	selectedDeviceLabels: Map<string, string>
	deviceSearch: string
	isSearchingDevices: boolean
	searchedDevices: DeviceDto[]
	onTitleTemplateChange: (value: string) => void
	onDescriptionTemplateChange: (value: string) => void
	onAppendPlaceholder: (token: string) => void
	onClearDevices: () => void
	onToggleDevice: (id: string, label: string) => void
	onDeviceSearchChange: (value: string) => void
}

export function TodoBulkJsonSection({
	formValues,
	allowedCategoryIds,
	isAtDeviceLimit,
	selectedDeviceLabels,
	deviceSearch,
	isSearchingDevices,
	searchedDevices,
	onTitleTemplateChange,
	onDescriptionTemplateChange,
	onAppendPlaceholder,
	onClearDevices,
	onToggleDevice,
	onDeviceSearchChange
}: TodoBulkJsonSectionProps) {
	return (
		<div className="space-y-3">
			<div className="border-border/70 space-y-2 rounded-xl border p-3">
				<CompactInput
					id="todo-bulk-title-template"
					label="Plantilla de título"
					required
					placeholder="Ej. Mantenimiento {{computerName}} ({{serial}})"
					value={formValues.titleTemplate}
					onChange={onTitleTemplateChange}
				/>
				<div className="flex flex-wrap items-center gap-1.5">
					<span className="text-muted-foreground text-[11px]">Insertar placeholder:</span>
					{BULK_TEMPLATE_PLACEHOLDERS.map(token => (
						<button
							key={token}
							type="button"
							onClick={() => onAppendPlaceholder(token)}
							className="border-border bg-muted/40 hover:bg-muted rounded border px-1.5 py-0.5 font-mono text-[11px]"
						>
							{token}
						</button>
					))}
				</div>
				<CompactTextarea
					id="todo-bulk-desc-template"
					label="Plantilla de descripción (opcional)"
					rows={2}
					placeholder="Ej. Equipo activo {{activo}} ubicado en {{locationName}}."
					value={formValues.descriptionTemplate}
					onChange={onDescriptionTemplateChange}
				/>
			</div>

			<div className="border-border/70 space-y-2 rounded-xl border p-3">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<p className="text-foreground text-xs font-semibold">
						Equipos seleccionados ({formValues.deviceIds.length} / {MAX_TODO_BULK_ITEMS}
						)
					</p>
					{formValues.deviceIds.length > 0 && (
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Limpiar selección"
							onClick={onClearDevices}
						/>
					)}
				</div>
				{isAtDeviceLimit && (
					<p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
						Has alcanzado el límite máximo de {MAX_TODO_BULK_ITEMS} equipos por lote.
					</p>
				)}
				{allowedCategoryIds !== null && (
					<p className="text-muted-foreground text-[11px]">
						Solo se listan equipos cuyas categorías están autorizadas por tu política
						ABAC (pueden pertenecer a cualquier área o agencia).
					</p>
				)}

				{formValues.deviceIds.length > 0 && (
					<div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
						{formValues.deviceIds.map(id => (
							<Badge key={id} variant="info-soft" size="sm" className="gap-1">
								<span>{selectedDeviceLabels.get(id) ?? id}</span>
								<button
									type="button"
									aria-label={`Quitar equipo ${selectedDeviceLabels.get(id) ?? id}`}
									onClick={() =>
										onToggleDevice(id, selectedDeviceLabels.get(id) ?? id)
									}
									className="ml-1 font-bold hover:opacity-75"
								>
									×
								</button>
							</Badge>
						))}
					</div>
				)}

				<CompactInput
					id="todo-bulk-device-search"
					type="search"
					label="Buscar equipos por serial"
					placeholder="Escribe al menos 2 caracteres del serial..."
					value={deviceSearch}
					onChange={onDeviceSearchChange}
				/>

				<div className="max-h-36 space-y-1 overflow-y-auto rounded-lg border p-2">
					{isSearchingDevices ? (
						<p className="text-muted-foreground text-xs">Buscando equipos...</p>
					) : searchedDevices.length === 0 ? (
						<p className="text-muted-foreground text-xs">
							No hay resultados de equipos para agregar.
						</p>
					) : (
						searchedDevices.map(dev => {
							const isChecked = formValues.deviceIds.includes(dev.id)
							const label = [
								dev.computer?.computerName || dev.serial || dev.id,
								dev.serial && dev.computer?.computerName
									? `(${dev.serial})`
									: undefined
							]
								.filter(Boolean)
								.join(' ')
							const isDisabledCheckbox = isAtDeviceLimit && !isChecked
							return (
								<label
									key={dev.id}
									className={`flex items-center gap-2 rounded px-1.5 py-1 text-xs ${
										isDisabledCheckbox
											? 'cursor-not-allowed opacity-50'
											: 'hover:bg-muted/40 cursor-pointer'
									}`}
								>
									<input
										type="checkbox"
										checked={isChecked}
										disabled={isDisabledCheckbox}
										onChange={() => onToggleDevice(dev.id, label)}
										className="accent-azul h-3.5 w-3.5 rounded"
									/>
									<span className="font-mono">{label}</span>
									{dev.location?.name && (
										<span className="text-muted-foreground truncate">
											· {dev.location.name}
										</span>
									)}
								</label>
							)
						})
					)}
				</div>
			</div>
		</div>
	)
}
