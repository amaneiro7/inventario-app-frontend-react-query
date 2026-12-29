import { memo } from 'react'
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react'
import type { KnownErrorDto } from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import { Badge } from '@/shared/ui/Badge'

interface SuggestedKnownErrorCardProps {
	errorItem: KnownErrorDto
	isExpanded: boolean
	onToggleExpand: () => void
}

/**
 * Tarjeta colapsable para mostrar un error conocido recomendado antes de crear un ticket.
 */
export const SuggestedKnownErrorCard = memo(
	({ errorItem, isExpanded, onToggleExpand }: SuggestedKnownErrorCardProps) => {
		return (
			<div className="border-border bg-card rounded-lg border p-3 text-xs">
				<div className="flex flex-wrap items-start justify-between gap-2">
					<div className="flex min-w-0 items-start gap-2">
						<AlertTriangle
							className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
							aria-hidden="true"
						/>
						<div className="min-w-0">
							<div className="flex flex-wrap items-center gap-1.5">
								<Badge variant="warning-soft" size="sm">
									{errorItem.code}
								</Badge>
								<span className="text-foreground font-semibold">
									{errorItem.title}
								</span>
							</div>
							<p className="text-muted-foreground mt-0.5 line-clamp-2">
								{errorItem.symptoms}
							</p>
						</div>
					</div>
					<button
						type="button"
						onClick={onToggleExpand}
						className="text-azul dark:text-azul-300 inline-flex shrink-0 items-center gap-1 font-medium hover:underline"
					>
						{isExpanded ? (
							<>
								<ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
								Ocultar solución
							</>
						) : (
							<>
								<ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
								Ver solución
							</>
						)}
					</button>
				</div>
				{isExpanded && (
					<div className="border-border bg-muted/40 mt-3 space-y-2 rounded-lg border p-3">
						<div>
							<p className="text-foreground font-semibold">Pasos de solución:</p>
							<p className="text-muted-foreground whitespace-pre-wrap">
								{errorItem.resolutionSteps}
							</p>
						</div>
						{errorItem.workaround && (
							<div>
								<p className="text-foreground font-semibold">Solución temporal:</p>
								<p className="text-muted-foreground whitespace-pre-wrap">
									{errorItem.workaround}
								</p>
							</div>
						)}
					</div>
				)}
			</div>
		)
	}
)

SuggestedKnownErrorCard.displayName = 'SuggestedKnownErrorCard'
