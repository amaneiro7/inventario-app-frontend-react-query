import { lazy, memo, Suspense } from 'react'
import {
	TICKET_APPROVER_STRATEGY_LABELS,
	TicketApproverStrategyEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketTemplateFormState } from '@/entities/ticket/infra/reducers/ticketTemplateFormReducer'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import type { TemplateScalarField } from '../model/useTicketTemplateForm'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)
const UserCombobox = lazy(() =>
	import('@/entities/user/infra/ui/UserComboBox').then(m => ({
		default: m.UserCombobox
	}))
)

interface TemplateBehaviorTogglesProps {
	state: TicketTemplateFormState
	canReadUnidades: boolean
	canReadUsers: boolean
	setField: <K extends TemplateScalarField>(field: K, value: TicketTemplateFormState[K]) => void
}

/**
 * Opciones de comportamiento de la plantilla y configuración condicional de aprobación.
 */
export const TemplateBehaviorToggles = memo(
	({ state, canReadUnidades, canReadUsers, setField }: TemplateBehaviorTogglesProps) => {
		return (
			<>
				<div className="border-border grid grid-cols-1 gap-3 rounded-lg border p-3.5 sm:grid-cols-2 lg:grid-cols-3">
					<label className="flex cursor-pointer items-center gap-2 font-medium">
						<input
							type="checkbox"
							checked={state.isActive}
							onChange={e => setField('isActive', e.target.checked)}
							className="accent-azul h-4 w-4 rounded"
						/>
						Plantilla activa
					</label>
					<label className="flex cursor-pointer items-center gap-2 font-medium">
						<input
							type="checkbox"
							checked={state.allowFcr}
							onChange={e => setField('allowFcr', e.target.checked)}
							className="accent-azul h-4 w-4 rounded"
						/>
						Permitir resolución 1er contacto (FCR)
					</label>
					<div className="flex items-center gap-2">
						<label className="flex cursor-pointer items-center gap-2 font-medium">
							<input
								type="checkbox"
								checked={state.allowSelfClaim}
								onChange={e => setField('allowSelfClaim', e.target.checked)}
								className="accent-azul h-4 w-4 rounded"
							/>
							Permitir que los técnicos tomen el caso (autoasignación)
						</label>
						<HelpTooltip text="Si se desactiva, solo usuarios con permiso tickets:assign (Coordinador) o Administradores podrán tomarlo o asignarlo." />
					</div>
					<div className="flex items-center gap-2">
						<label className="flex cursor-pointer items-center gap-2 font-medium">
							<input
								type="checkbox"
								checked={state.allowSelfUnitCreation}
								onChange={e => setField('allowSelfUnitCreation', e.target.checked)}
								className="accent-azul h-4 w-4 rounded"
							/>
							Permitir creación hacia la propia unidad
						</label>
						<HelpTooltip text="Permite a usuarios con permiso tickets:create-for-own-unit crear tickets enrutados a su propia unidad." />
					</div>
					<label className="flex cursor-pointer items-center gap-2 font-medium">
						<input
							type="checkbox"
							checked={state.requiresDevice}
							onChange={e => setField('requiresDevice', e.target.checked)}
							className="accent-azul h-4 w-4 rounded"
						/>
						Requiere equipo vinculado
					</label>
					<label className="flex cursor-pointer items-center gap-2 font-medium">
						<input
							type="checkbox"
							checked={state.requiresLocation}
							onChange={e => setField('requiresLocation', e.target.checked)}
							className="accent-azul h-4 w-4 rounded"
						/>
						Requiere ubicación
					</label>
					<label className="flex cursor-pointer items-center gap-2 font-medium">
						<input
							type="checkbox"
							checked={state.requiresApproval}
							onChange={e => setField('requiresApproval', e.target.checked)}
							className="accent-azul h-4 w-4 rounded"
						/>
						Requiere aprobación previa
					</label>
				</div>

				{state.requiresApproval && (
					<div className="grid grid-cols-1 gap-4 rounded-lg border border-amber-500/35 bg-amber-500/5 p-3.5 sm:grid-cols-2">
						<FloatingSelect
							id="tpl-approver-strat"
							name="approverStrategy"
							label="Estrategia de aprobación"
							value={state.approverStrategy}
							onChange={e =>
								setField(
									'approverStrategy',
									e.target.value as TicketApproverStrategyEnum
								)
							}
						>
							{Object.values(TicketApproverStrategyEnum).map(s => (
								<option key={s} value={s}>
									{TICKET_APPROVER_STRATEGY_LABELS[s]}
								</option>
							))}
						</FloatingSelect>
						{state.approverStrategy === TicketApproverStrategyEnum.SPECIFIC_UNIT &&
							canReadUnidades && (
								<Suspense fallback={<InputFallback />}>
									<UnidadCombobox
										method="search"
										name="approverUnidadId"
										label="Unidad aprobadora"
										value={state.approverUnidadId}
										handleChange={(_n, val) =>
											setField('approverUnidadId', String(val ?? ''))
										}
									/>
								</Suspense>
							)}
						{state.approverStrategy === TicketApproverStrategyEnum.SPECIFIC_USER &&
							canReadUsers && (
								<Suspense fallback={<InputFallback />}>
									<UserCombobox
										name="approverUserId"
										label="Usuario aprobador"
										value={state.approverUserId}
										handleChange={(_n, val) =>
											setField('approverUserId', String(val ?? ''))
										}
									/>
								</Suspense>
							)}
					</div>
				)}
			</>
		)
	}
)

TemplateBehaviorToggles.displayName = 'TemplateBehaviorToggles'
