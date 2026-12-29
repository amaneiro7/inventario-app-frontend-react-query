import { memo } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { TicketFormFieldType } from '@/entities/ticket/domain/ticketCatalog.types'
import type {
	TicketTemplateFormAction,
	TicketTemplateFormState
} from '@/entities/ticket/infra/reducers/ticketTemplateFormReducer'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'

const FIELD_TYPES: Array<{ value: TicketFormFieldType; label: string }> = [
	{ value: 'text', label: 'Texto corto' },
	{ value: 'textarea', label: 'Texto largo' },
	{ value: 'number', label: 'Número' },
	{ value: 'date', label: 'Fecha' },
	{ value: 'select', label: 'Lista desplegable' },
	{ value: 'multiselect', label: 'Selección múltiple' },
	{ value: 'boolean', label: 'Sí / No (Checkbox)' }
]

interface TemplateDynamicFieldsEditorProps {
	fields: TicketTemplateFormState['fields']
	dispatch: React.Dispatch<TicketTemplateFormAction>
}

/**
 * Editor visual de campos dinámicos (`formSchema`) para la plantilla.
 */
export const TemplateDynamicFieldsEditor = memo(
	({ fields, dispatch }: TemplateDynamicFieldsEditorProps) => {
		return (
			<div className="border-border space-y-3 rounded-lg border p-3.5">
				<div className="flex items-center justify-between gap-2">
					<h3 className="text-sm font-semibold">Campos dinámicos (formSchema)</h3>
					<button
						type="button"
						onClick={() => dispatch({ type: 'addDynamicField' })}
						className="border-border bg-background hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium"
					>
						<Plus className="h-3.5 w-3.5" aria-hidden="true" />
						Agregar campo
					</button>
				</div>

				{fields.length === 0 ? (
					<p className="text-muted-foreground">Sin campos adicionales configurados.</p>
				) : (
					<div className="space-y-3">
						{fields.map(field => (
							<div
								key={field.id}
								className="border-border bg-muted/20 grid grid-cols-1 gap-3 rounded-lg border p-3 sm:grid-cols-2 lg:grid-cols-3"
							>
								<Input
									id={`df-name-${field.id}`}
									name={`df-name-${field.id}`}
									label="Clave interna"
									value={field.name}
									placeholder="ej. sistema"
									onChange={e =>
										dispatch({
											type: 'updateDynamicField',
											payload: {
												id: field.id,
												patch: { name: e.target.value }
											}
										})
									}
								/>
								<Input
									id={`df-label-${field.id}`}
									name={`df-label-${field.id}`}
									label="Etiqueta visible"
									value={field.label}
									onChange={e =>
										dispatch({
											type: 'updateDynamicField',
											payload: {
												id: field.id,
												patch: { label: e.target.value }
											}
										})
									}
								/>
								<FloatingSelect
									id={`df-type-${field.id}`}
									name={`df-type-${field.id}`}
									label="Tipo"
									value={field.type}
									onChange={e =>
										dispatch({
											type: 'updateDynamicField',
											payload: {
												id: field.id,
												patch: {
													type: e.target.value as TicketFormFieldType
												}
											}
										})
									}
								>
									{FIELD_TYPES.map(ft => (
										<option key={ft.value} value={ft.value}>
											{ft.label}
										</option>
									))}
								</FloatingSelect>
								<Input
									id={`df-placeholder-${field.id}`}
									name={`df-placeholder-${field.id}`}
									label="Placeholder"
									value={field.placeholder}
									onChange={e =>
										dispatch({
											type: 'updateDynamicField',
											payload: {
												id: field.id,
												patch: { placeholder: e.target.value }
											}
										})
									}
								/>
								<label className="flex items-center gap-1.5 text-xs">
									<input
										type="checkbox"
										checked={field.required}
										onChange={e =>
											dispatch({
												type: 'updateDynamicField',
												payload: {
													id: field.id,
													patch: { required: e.target.checked }
												}
											})
										}
										className="accent-azul h-3.5 w-3.5 rounded"
									/>
									Obligatorio
								</label>
								<div className="flex items-center justify-end">
									<button
										type="button"
										onClick={() =>
											dispatch({
												type: 'removeDynamicField',
												payload: field.id
											})
										}
										aria-label="Eliminar campo dinámico"
										className="text-muted-foreground hover:text-destructive rounded p-1"
									>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
									</button>
								</div>
								{(field.type === 'select' || field.type === 'multiselect') && (
									<div className="sm:col-span-2 lg:col-span-3">
										<Input
											id={`df-options-${field.id}`}
											name={`df-options-${field.id}`}
											label="Opciones (separadas por coma)"
											value={field.optionsText}
											placeholder="Ej. ERP, Correo, VPN"
											onChange={e =>
												dispatch({
													type: 'updateDynamicField',
													payload: {
														id: field.id,
														patch: { optionsText: e.target.value }
													}
												})
											}
										/>
									</div>
								)}
							</div>
						))}
					</div>
				)}
			</div>
		)
	}
)

TemplateDynamicFieldsEditor.displayName = 'TemplateDynamicFieldsEditor'
