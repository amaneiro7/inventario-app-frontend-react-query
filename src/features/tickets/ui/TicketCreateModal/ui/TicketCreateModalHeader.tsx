import { memo } from 'react'
import { startOnboardingTour } from '@/features/onboarding-tour/lib/startOnboardingTour'
import { Icon } from '@/shared/ui/icon/Icon'

interface TicketCreateModalHeaderProps {
	hasSelectedTemplate: boolean
	areaName: string
	categoryName: string
	templateName?: string
	userId?: string
	onClose: () => void
}

/**
 * Cabecera del modal de creación de tickets con acceso a la guía interactiva.
 */
export const TicketCreateModalHeader = memo(
	({
		hasSelectedTemplate,
		areaName,
		categoryName,
		templateName,
		userId,
		onClose
	}: TicketCreateModalHeaderProps) => {
		return (
			<div
				data-tour="ticket-form-header"
				className="border-border flex items-center justify-between gap-3 border-b px-6 py-4"
			>
				<div>
					<h2 className="text-lg font-semibold">
						{hasSelectedTemplate
							? 'Detalles de la solicitud'
							: 'Nueva solicitud de soporte'}
					</h2>
					<p className="text-muted-foreground text-xs">
						{hasSelectedTemplate
							? `${areaName} · ${categoryName} · ${templateName ?? ''}`
							: 'Selecciona el tipo de solicitud en el catálogo de servicios.'}
					</p>
				</div>
				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={() =>
							void startOnboardingTour('ticket-create-form', {
								userId
							})
						}
						title="Ver guía paso a paso de este formulario"
						className="border-border bg-muted/60 text-foreground hover:bg-muted inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
					>
						<Icon name="helpCircle" className="text-naranja h-3.5 w-3.5" aria-hidden />
						Guía
					</button>
					<button
						type="button"
						onClick={onClose}
						aria-label="Cerrar modal de nueva solicitud"
						className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md p-1.5 transition-colors"
					>
						<Icon name="x" className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
			</div>
		)
	}
)

TicketCreateModalHeader.displayName = 'TicketCreateModalHeader'
