import { memo } from 'react'
import { Lightbulb } from 'lucide-react'
import { useTicketKnowledgeSuggestions } from './model/useTicketKnowledgeSuggestions'
import { SuggestedKnownErrorCard } from './ui/SuggestedKnownErrorCard'
import { SuggestedManualCard } from './ui/SuggestedManualCard'

interface TicketKnowledgeSuggestionsProps {
	suggestedManualIds?: string[]
	suggestedKnownErrorIds?: string[]
}

export const TicketKnowledgeSuggestions = memo(
	({
		suggestedManualIds = [],
		suggestedKnownErrorIds = []
	}: TicketKnowledgeSuggestionsProps) => {
		const {
			loadedManuals,
			loadedErrors,
			isLoadingAny,
			canDownloadManuals,
			isDownloadingPdf,
			expandedIds,
			toggleExpand,
			handleDownloadManual
		} = useTicketKnowledgeSuggestions({
			suggestedManualIds,
			suggestedKnownErrorIds
		})

		if (suggestedManualIds.length === 0 && suggestedKnownErrorIds.length === 0) {
			return null
		}

		return (
			<div className="space-y-3 rounded-xl border border-sky-500/35 bg-sky-500/5 p-4">
				<div className="flex items-start gap-2.5">
					<Lightbulb
						className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400"
						aria-hidden="true"
					/>
					<div className="space-y-0.5">
						<h4 className="text-foreground text-sm font-semibold">
							Antes de crear tu solicitud, revisa estas soluciones recomendadas
						</h4>
						<p className="text-muted-foreground text-xs">
							Es posible que puedas resolver tu incidencia de forma inmediata.
						</p>
					</div>
				</div>

				{isLoadingAny && (
					<p className="text-muted-foreground text-xs">Cargando guías recomendadas...</p>
				)}

				{!isLoadingAny && loadedManuals.length === 0 && loadedErrors.length === 0 && (
					<p className="text-muted-foreground text-xs">
						Esta plantilla cuenta con guías de soporte asociadas; si el problema
						persiste, continúa creando tu solicitud.
					</p>
				)}

				{loadedManuals.length > 0 && (
					<div className="space-y-2">
						{loadedManuals.map(manual => {
							const key = `m-${manual.id}`
							return (
								<SuggestedManualCard
									key={key}
									manual={manual}
									isExpanded={Boolean(expandedIds[key])}
									canDownload={canDownloadManuals}
									isDownloading={isDownloadingPdf}
									onToggleExpand={() => toggleExpand(key)}
									onDownload={() => handleDownloadManual(manual)}
								/>
							)
						})}
					</div>
				)}

				{loadedErrors.length > 0 && (
					<div className="space-y-2">
						{loadedErrors.map(errorItem => {
							const key = `ke-${errorItem.id}`
							return (
								<SuggestedKnownErrorCard
									key={key}
									errorItem={errorItem}
									isExpanded={Boolean(expandedIds[key])}
									onToggleExpand={() => toggleExpand(key)}
								/>
							)
						})}
					</div>
				)}
			</div>
		)
	}
)

TicketKnowledgeSuggestions.displayName = 'TicketKnowledgeSuggestions'
