import { lazy, memo, Suspense } from 'react'
import {
	TICKET_PRIORITY_LABELS,
	TICKET_ROUTING_MODE_LABELS,
	TICKET_TYPE_LABELS,
	TICKET_VISIBILITY_SCOPE_LABELS,
	TicketPriorityEnum,
	TicketRoutingModeEnum,
	TicketTypeEnum,
	TicketVisibilityScopeEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketAreaDto } from '@/entities/ticket/domain/ticketCatalog.types'
import type { TicketTemplateFormState } from '@/entities/ticket/infra/reducers/ticketTemplateFormReducer'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { Textarea } from '@/shared/ui/Input/Textarea'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import type { TemplateScalarField } from '../model/useTicketTemplateForm'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)

interface TemplateGeneralFieldsProps {
	state: TicketTemplateFormState
	areas: TicketAreaDto[]
	canReadUnidades: boolean
	setField: <K extends TemplateScalarField>(field: K, value: TicketTemplateFormState[K]) => void
}

/**
 * Campos generales, clasificación, enrutamiento y tiempos SLA de la plantilla.
 */
export const TemplateGeneralFields = memo(
	({ state, areas, canReadUnidades, setField }: TemplateGeneralFieldsProps) => {
		return (
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<FloatingSelect
					id="tpl-category"
					name="categoryId"
					label="Categoría"
					required
					value={state.categoryId}
					onChange={e => setField('categoryId', e.target.value)}
				>
					<option value="">Seleccionar...</option>
					{areas.map(area => (
						<optgroup key={area.id} label={area.name}>
							{(area.categories ?? []).map(cat => (
								<option key={cat.id} value={cat.id}>
									{cat.name}
								</option>
							))}
						</optgroup>
					))}
				</FloatingSelect>

				<Input
					id="tpl-name"
					name="name"
					label="Nombre"
					required
					value={state.name}
					onChange={e => setField('name', e.target.value)}
				/>

				<Input
					id="tpl-code"
					name="code"
					label="Código"
					placeholder="Ej. VPN_ACCESS"
					value={state.code}
					onChange={e => setField('code', e.target.value)}
				/>

				<div className="sm:col-span-2 lg:col-span-3">
					<Textarea
						id="tpl-desc"
						name="description"
						label="Descripción"
						rows={2}
						value={state.description}
						onChange={e => setField('description', e.target.value)}
					/>
				</div>

				<FloatingSelect
					id="tpl-type"
					name="ticketType"
					label="Tipo (interno)"
					value={state.ticketType}
					onChange={e => setField('ticketType', e.target.value as TicketTypeEnum)}
				>
					{Object.values(TicketTypeEnum).map(t => (
						<option key={t} value={t}>
							{TICKET_TYPE_LABELS[t]}
						</option>
					))}
				</FloatingSelect>

				<FloatingSelect
					id="tpl-priority"
					name="defaultPriority"
					label="Prioridad por defecto"
					value={state.defaultPriority}
					onChange={e =>
						setField('defaultPriority', e.target.value as TicketPriorityEnum)
					}
				>
					{Object.values(TicketPriorityEnum).map(p => (
						<option key={p} value={p}>
							{TICKET_PRIORITY_LABELS[p]}
						</option>
					))}
				</FloatingSelect>

				<FloatingSelect
					id="tpl-visibility"
					name="visibilityScope"
					label="Visibilidad"
					value={state.visibilityScope}
					onChange={e =>
						setField('visibilityScope', e.target.value as TicketVisibilityScopeEnum)
					}
				>
					{Object.values(TicketVisibilityScopeEnum).map(v => (
						<option key={v} value={v}>
							{TICKET_VISIBILITY_SCOPE_LABELS[v]}
						</option>
					))}
				</FloatingSelect>

				<FloatingSelect
					id="tpl-routing"
					name="routingMode"
					label="Modo de enrutamiento"
					value={state.routingMode}
					onChange={e =>
						setField('routingMode', e.target.value as TicketRoutingModeEnum)
					}
				>
					{Object.values(TicketRoutingModeEnum).map(r => (
						<option key={r} value={r}>
							{TICKET_ROUTING_MODE_LABELS[r]}
						</option>
					))}
				</FloatingSelect>

				{state.routingMode === TicketRoutingModeEnum.FIXED_UNIT && canReadUnidades && (
					<Suspense fallback={<InputFallback />}>
						<UnidadCombobox
							method="search"
							name="fixedUnidadId"
							label="Unidad fija destino"
							value={state.fixedUnidadId}
							handleChange={(_n, val) => setField('fixedUnidadId', String(val ?? ''))}
						/>
					</Suspense>
				)}

				<Input
					id="tpl-sort"
					name="sortOrder"
					type="number"
					label="Orden"
					value={state.sortOrder}
					onChange={e => setField('sortOrder', e.target.value)}
				/>

				<Input
					id="tpl-sla-resp"
					name="slaResponseMinutes"
					type="number"
					min={0}
					label="SLA Respuesta (min)"
					value={state.slaResponseMinutes}
					onChange={e => setField('slaResponseMinutes', e.target.value)}
				/>

				<Input
					id="tpl-sla-res"
					name="slaResolutionMinutes"
					type="number"
					min={0}
					label="SLA Resolución (min)"
					value={state.slaResolutionMinutes}
					onChange={e => setField('slaResolutionMinutes', e.target.value)}
				/>
			</div>
		)
	}
)

TemplateGeneralFields.displayName = 'TemplateGeneralFields'
