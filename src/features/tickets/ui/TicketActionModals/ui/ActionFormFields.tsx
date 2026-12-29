import { lazy, Suspense } from 'react'
import { ArrowRightLeft, CopyPlus } from 'lucide-react'
import type { TicketAreaDto } from '@/entities/ticket/domain/ticketCatalog.types'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { Textarea } from '@/shared/ui/Input/Textarea'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import type { TicketConsoleAction } from '../constants/ticketActionConfig'

const UserCombobox = lazy(() =>
	import('@/entities/user/infra/ui/UserComboBox').then(m => ({
		default: m.UserCombobox
	}))
)
const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)

interface KnownErrorOption {
	id: string
	code: string
	title: string
}

interface ActionFormFieldsProps {
	activeAction: TicketConsoleAction
	ticketCode: string
	needsCatalog: boolean
	canReadUsers: boolean
	canReadUnidades: boolean
	canReadKnownErrors: boolean
	catalogAreas: TicketAreaDto[]
	knownErrors: KnownErrorOption[]
	assignedToUserId: string
	onAssignedToUserChange: (value: string) => void
	assignedUnidadId: string
	onAssignedUnidadChange: (value: string) => void
	templateId: string
	onTemplateChange: (value: string) => void
	reason: string
	onReasonChange: (value: string) => void
	resolutionSummary: string
	onResolutionSummaryChange: (value: string) => void
	knownErrorId: string
	onKnownErrorChange: (value: string) => void
	cloneTitle: string
	onCloneTitleChange: (value: string) => void
	cloneDescription: string
	onCloneDescriptionChange: (value: string) => void
}

/**
 * Campos dinámicos y avisos informativos según la acción seleccionada en la consola.
 */
export const ActionFormFields = ({
	activeAction,
	ticketCode,
	needsCatalog,
	canReadUsers,
	canReadUnidades,
	canReadKnownErrors,
	catalogAreas,
	knownErrors,
	assignedToUserId,
	onAssignedToUserChange,
	assignedUnidadId,
	onAssignedUnidadChange,
	templateId,
	onTemplateChange,
	reason,
	onReasonChange,
	resolutionSummary,
	onResolutionSummaryChange,
	knownErrorId,
	onKnownErrorChange,
	cloneTitle,
	onCloneTitleChange,
	cloneDescription,
	onCloneDescriptionChange
}: ActionFormFieldsProps) => {
	return (
		<>
			{activeAction === 'redirect' && (
				<div className="flex items-start gap-2.5 rounded-lg border border-sky-500/35 bg-sky-500/10 p-3 text-xs">
					<ArrowRightLeft
						className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400"
						aria-hidden="true"
					/>
					<p>
						<strong>Redirigir (in-place):</strong> conserva el código{' '}
						<strong>{ticketCode}</strong> y reasigna la clasificación y cola de
						atención.
					</p>
				</div>
			)}

			{activeAction === 'cancelAndClone' && (
				<div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs">
					<CopyPlus
						className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300"
						aria-hidden="true"
					/>
					<p>
						<strong>Anular y clonar:</strong> cancela <strong>{ticketCode}</strong> y
						crea un nuevo ticket vinculado mediante <code>parentTicketId</code>.
					</p>
				</div>
			)}

			{activeAction === 'assign' && (
				<div className="space-y-4">
					{canReadUnidades && (
						<Suspense fallback={<InputFallback />}>
							<UnidadCombobox
								method="search"
								name="assignedUnidadId"
								label="Unidad asignada (opcional)"
								value={assignedUnidadId}
								handleChange={(_n, val) => onAssignedUnidadChange(String(val ?? ''))}
							/>
						</Suspense>
					)}
					{canReadUsers && (
						<div className="space-y-2">
							<Suspense fallback={<InputFallback />}>
								<UserCombobox
									name="assignedToUserId"
									label="Agente responsable"
									value={assignedToUserId}
									handleChange={(_n, val) =>
										onAssignedToUserChange(String(val ?? ''))
									}
								/>
							</Suspense>
							<button
								type="button"
								onClick={() => onAssignedToUserChange('')}
								className="text-azul dark:text-azul-300 text-xs font-medium hover:underline"
							>
								Dejar sin asignar (devolver a cola de unidad)
							</button>
						</div>
					)}
				</div>
			)}

			{needsCatalog && (
				<FloatingSelect
					id="action-template-id"
					name="templateId"
					label="Plantilla destino"
					required
					value={templateId}
					onChange={event => onTemplateChange(event.target.value)}
				>
					<option value="">Seleccionar plantilla...</option>
					{catalogAreas.map(area =>
						(area.categories ?? []).map(cat => (
							<optgroup key={cat.id} label={`${area.name} — ${cat.name}`}>
								{(cat.templates ?? []).map(tpl => (
									<option key={tpl.id} value={tpl.id}>
										{tpl.name}
									</option>
								))}
							</optgroup>
						))
					)}
				</FloatingSelect>
			)}

			{activeAction === 'redirect' && canReadUnidades && (
				<Suspense fallback={<InputFallback />}>
					<UnidadCombobox
						method="search"
						name="redirectUnidadId"
						label="Unidad destino específica (opcional)"
						value={assignedUnidadId}
						handleChange={(_n, val) => onAssignedUnidadChange(String(val ?? ''))}
					/>
				</Suspense>
			)}

			{activeAction === 'cancelAndClone' && (
				<div className="space-y-4">
					<Input
						id="clone-title"
						name="cloneTitle"
						label="Título del nuevo ticket (opcional)"
						value={cloneTitle}
						onChange={event => onCloneTitleChange(event.target.value)}
					/>
					<Textarea
						id="clone-description"
						name="cloneDescription"
						label="Descripción del nuevo ticket (opcional)"
						rows={3}
						value={cloneDescription}
						onChange={event => onCloneDescriptionChange(event.target.value)}
					/>
				</div>
			)}

			{activeAction === 'resolve' && (
				<div className="space-y-4">
					<Textarea
						id="action-resolution"
						name="resolutionSummary"
						label="Resumen de resolución"
						required
						rows={4}
						value={resolutionSummary}
						placeholder="Describe cómo se solucionó la solicitud o incidente..."
						onChange={event => onResolutionSummaryChange(event.target.value)}
					/>

					{canReadKnownErrors && (
						<FloatingSelect
							id="action-known-error"
							name="knownErrorId"
							label="Vincular error conocido (opcional)"
							value={knownErrorId}
							onChange={event => onKnownErrorChange(event.target.value)}
						>
							<option value="">Ninguno</option>
							{knownErrors.map(ke => (
								<option key={ke.id} value={ke.id}>
									[{ke.code}] {ke.title}
								</option>
							))}
						</FloatingSelect>
					)}
				</div>
			)}

			{activeAction !== 'assign' && activeAction !== 'resolve' && (
				<Textarea
					id="action-reason"
					name="reason"
					label={
						activeAction === 'approve' || activeAction === 'reject'
							? 'Comentario (opcional)'
							: 'Motivo'
					}
					required={
						activeAction === 'redirect' ||
						activeAction === 'cancelAndClone' ||
						activeAction === 'cancel'
					}
					rows={3}
					value={reason}
					placeholder="Escribe los detalles correspondientes..."
					onChange={event => onReasonChange(event.target.value)}
				/>
			)}
		</>
	)
}
