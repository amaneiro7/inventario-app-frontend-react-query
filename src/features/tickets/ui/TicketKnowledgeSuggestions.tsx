import { memo, useMemo, useState } from 'react'
import { useQueries } from '@tanstack/react-query'
import { AlertTriangle, BookOpen, ChevronDown, ChevronUp, Download, Lightbulb } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { KnownErrorGetter } from '@/entities/knowledgeBase/application/KnownErrorUseCases'
import { ManualGetter } from '@/entities/knowledgeBase/application/ManualUseCases'
import { KnownErrorHttpRepository } from '@/entities/knowledgeBase/infra/service/KnownErrorHttpRepository'
import { ManualHttpRepository } from '@/entities/knowledgeBase/infra/service/ManualHttpRepository'
import { useDownloadManualPdfMutation } from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'

interface TicketKnowledgeSuggestionsProps {
	suggestedManualIds?: string[]
	suggestedKnownErrorIds?: string[]
}

export const TicketKnowledgeSuggestions = memo(
	({
		suggestedManualIds = [],
		suggestedKnownErrorIds = []
	}: TicketKnowledgeSuggestionsProps) => {
		const { hasPermission } = usePermissionCheck()
		const canReadManuals = hasPermission(PERMISSIONS.MANUALS.READ)
		const canDownloadManuals = hasPermission(PERMISSIONS.MANUALS.DOWNLOAD)
		const canReadKnownErrors = hasPermission(PERMISSIONS.KNOWN_ERRORS.READ)
		const downloadPdf = useDownloadManualPdfMutation()

		const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({})

		const manualGetter = useMemo(() => new ManualGetter(new ManualHttpRepository()), [])
		const knownErrorGetter = useMemo(
			() => new KnownErrorGetter(new KnownErrorHttpRepository()),
			[]
		)

		const manualQueries = useQueries({
			queries: suggestedManualIds.map(id => ({
				queryKey: ['manual', id] as const,
				queryFn: () => manualGetter.execute(id),
				enabled: canReadManuals && Boolean(id),
				retry: false,
				staleTime: 1000 * 60 * 5
			}))
		})

		const knownErrorQueries = useQueries({
			queries: suggestedKnownErrorIds.map(id => ({
				queryKey: ['known-error', id] as const,
				queryFn: () => knownErrorGetter.execute(id),
				enabled: canReadKnownErrors && Boolean(id),
				retry: false,
				staleTime: 1000 * 60 * 5
			}))
		})

		if (suggestedManualIds.length === 0 && suggestedKnownErrorIds.length === 0) {
			return null
		}

		const loadedManuals = manualQueries.flatMap(q => (q.data ? [q.data] : []))
		const loadedErrors = knownErrorQueries.flatMap(q => (q.data ? [q.data] : []))
		const isLoadingAny =
			manualQueries.some(q => q.isLoading) || knownErrorQueries.some(q => q.isLoading)

		const toggleExpand = (id: string) => {
			setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }))
		}

		return (
			<div className="border-sky-500/35 bg-sky-500/5 space-y-3 rounded-xl border p-4">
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
							const isExpanded = Boolean(expandedIds[key])
							const hasPdf =
								manual.format !== 'MARKDOWN' &&
								Boolean(manual.hasFile || manual.filePath)
							return (
								<div
									key={key}
									className="border-border bg-card rounded-lg border p-3 text-xs"
								>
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
													<p className="text-muted-foreground mt-0.5">
														{manual.summary}
													</p>
												)}
											</div>
										</div>
										<div className="flex shrink-0 items-center gap-2">
											{manual.content && (
												<button
													type="button"
													onClick={() => toggleExpand(key)}
													className="text-azul dark:text-azul-300 inline-flex items-center gap-1 font-medium hover:underline"
												>
													{isExpanded ? (
														<>
															<ChevronUp
																className="h-3.5 w-3.5"
																aria-hidden="true"
															/>
															Ocultar guía
														</>
													) : (
														<>
															<ChevronDown
																className="h-3.5 w-3.5"
																aria-hidden="true"
															/>
															Ver guía
														</>
													)}
												</button>
											)}
											{hasPdf && canDownloadManuals && (
												<button
													type="button"
													disabled={downloadPdf.isPending}
													onClick={() =>
														downloadPdf.mutate({
															id: manual.id,
															fallbackName:
																manual.fileName || manual.title
														})
													}
													className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2 py-1 font-medium"
												>
													<Download
														className="h-3 w-3"
														aria-hidden="true"
													/>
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
						})}
					</div>
				)}

				{loadedErrors.length > 0 && (
					<div className="space-y-2">
						{loadedErrors.map(err => {
							const key = `ke-${err.id}`
							const isExpanded = Boolean(expandedIds[key])
							return (
								<div
									key={key}
									className="border-border bg-card rounded-lg border p-3 text-xs"
								>
									<div className="flex flex-wrap items-start justify-between gap-2">
										<div className="flex min-w-0 items-start gap-2">
											<AlertTriangle
												className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
												aria-hidden="true"
											/>
											<div className="min-w-0">
												<div className="flex flex-wrap items-center gap-1.5">
													<Badge variant="warning-soft" size="sm">
														{err.code}
													</Badge>
													<span className="text-foreground font-semibold">
														{err.title}
													</span>
												</div>
												<p className="text-muted-foreground mt-0.5 line-clamp-2">
													{err.symptoms}
												</p>
											</div>
										</div>
										<button
											type="button"
											onClick={() => toggleExpand(key)}
											className="text-azul dark:text-azul-300 inline-flex shrink-0 items-center gap-1 font-medium hover:underline"
										>
											{isExpanded ? (
												<>
													<ChevronUp
														className="h-3.5 w-3.5"
														aria-hidden="true"
													/>
													Ocultar solución
												</>
											) : (
												<>
													<ChevronDown
														className="h-3.5 w-3.5"
														aria-hidden="true"
													/>
													Ver solución
												</>
											)}
										</button>
									</div>
									{isExpanded && (
										<div className="border-border bg-muted/40 mt-3 space-y-2 rounded-lg border p-3">
											<div>
												<p className="text-foreground font-semibold">
													Pasos de solución:
												</p>
												<p className="text-muted-foreground whitespace-pre-wrap">
													{err.resolutionSteps}
												</p>
											</div>
											{err.workaround && (
												<div>
													<p className="text-foreground font-semibold">
														Solución temporal:
													</p>
													<p className="text-muted-foreground whitespace-pre-wrap">
														{err.workaround}
													</p>
												</div>
											)}
										</div>
									)}
								</div>
							)
						})}
					</div>
				)}
			</div>
		)
	}
)

TicketKnowledgeSuggestions.displayName = 'TicketKnowledgeSuggestions'
