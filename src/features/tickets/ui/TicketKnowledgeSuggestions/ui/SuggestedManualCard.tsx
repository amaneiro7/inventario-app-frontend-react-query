import { memo } from 'react'
import { BookOpen, ChevronDown, ChevronUp, Download } from 'lucide-react'
import type { ManualDto } from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import { Badge } from '@/shared/ui/Badge'

interface SuggestedManualCardProps {
	manual: ManualDto
	isExpanded: boolean
	canDownload: boolean
	isDownloading: boolean
	onToggleExpand: () => void
	onDownload: () => void
}

/**
 * Tarjeta colapsable para mostrar un manual recomendado antes de crear un ticket.
 */
export const SuggestedManualCard = memo(
	({
		manual,
		isExpanded,
		canDownload,
		isDownloading,
		onToggleExpand,
		onDownload
	}: SuggestedManualCardProps) => {
		const hasPdf =
			manual.format !== 'MARKDOWN' && Boolean(manual.hasFile || manual.filePath)

		return (
			<div className="border-border bg-card rounded-lg border p-3 text-xs">
				<div className="flex flex-wrap items-start justify-between gap-2">
					<div className="flex min-w-0 items-start gap-2">
						<BookOpen
							className="text-azul dark:text-azul-300 mt-0.5 h-4 w-4 shrink-0"
							aria-hidden="true"
						/>
						<div className="min-w-0">
							<div className="flex flex-wrap items-center gap-1.5">
								<span className="text-foreground font-semibold">
									{manual.title}
								</span>
								<Badge variant="info-soft" size="sm">
									{manual.format}
								</Badge>
							</div>
							{manual.summary && (
								<p className="text-muted-foreground mt-0.5">{manual.summary}</p>
							)}
						</div>
					</div>
					<div className="flex shrink-0 items-center gap-2">
						{manual.content && (
							<button
								type="button"
								onClick={onToggleExpand}
								className="text-azul dark:text-azul-300 inline-flex items-center gap-1 font-medium hover:underline"
							>
								{isExpanded ? (
									<>
										<ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
										Ocultar guía
									</>
								) : (
									<>
										<ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
										Ver guía
									</>
								)}
							</button>
						)}
						{hasPdf && canDownload && (
							<button
								type="button"
								disabled={isDownloading}
								onClick={onDownload}
								className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2 py-1 font-medium"
							>
								<Download className="h-3 w-3" aria-hidden="true" />
								Descargar PDF
							</button>
						)}
					</div>
				</div>
				{isExpanded && manual.content && (
					<pre className="bg-muted/40 border-border text-foreground mt-3 max-h-56 overflow-y-auto rounded-lg border p-3 font-sans text-xs whitespace-pre-wrap">
						{manual.content}
					</pre>
				)}
			</div>
		)
	}
)

SuggestedManualCard.displayName = 'SuggestedManualCard'
