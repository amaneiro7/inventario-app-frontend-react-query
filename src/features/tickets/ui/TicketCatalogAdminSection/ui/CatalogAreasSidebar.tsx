import { memo } from 'react'
import { Edit3, Plus, Trash2 } from 'lucide-react'
import type { TicketAreaDto } from '@/entities/ticket/domain/ticketCatalog.types'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'
import { Card, CardContent } from '@/shared/ui/Card'
import type { DeleteCatalogTarget } from '../model/useTicketCatalogAdmin'

interface CatalogAreasSidebarProps {
	areas: TicketAreaDto[]
	activeAreaId?: string
	canManage: boolean
	onSelectArea: (areaId: string) => void
	onCreateArea: () => void
	onEditArea: (area: TicketAreaDto) => void
	onRequestDelete: (target: DeleteCatalogTarget) => void
}

/**
 * Panel lateral con el listado seleccionable de áreas de soporte.
 */
export const CatalogAreasSidebar = memo(
	({
		areas,
		activeAreaId,
		canManage,
		onSelectArea,
		onCreateArea,
		onEditArea,
		onRequestDelete
	}: CatalogAreasSidebarProps) => {
		return (
			<Card className="h-fit">
				<CardContent className="space-y-3 p-4">
					<div className="flex items-center justify-between gap-2">
						<h3 className="text-sm font-semibold">Áreas ({areas.length})</h3>
						{canManage && (
							<button
								type="button"
								onClick={onCreateArea}
								className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
							>
								<Plus className="h-3.5 w-3.5" aria-hidden="true" />
								Nueva
							</button>
						)}
					</div>

					{areas.length === 0 ? (
						<p className="text-muted-foreground text-xs">Sin áreas registradas.</p>
					) : (
						<ul className="space-y-1.5">
							{areas.map(area => {
								const isActiveArea = activeAreaId === area.id
								return (
									<li
										key={area.id}
										className={cn(
											'border-border flex items-center justify-between gap-2 rounded-lg border p-2.5 text-xs transition-colors',
											isActiveArea
												? 'border-azul bg-azul/5 dark:border-azul-400'
												: 'hover:bg-muted/40'
										)}
									>
										<button
											type="button"
											onClick={() => onSelectArea(area.id)}
											className="min-w-0 flex-1 text-left"
										>
											<div className="flex items-center gap-1.5">
												<span className="truncate font-semibold">
													{area.name}
												</span>
												{area.isActive === false && (
													<Badge variant="neutral" size="sm">
														Inactiva
													</Badge>
												)}
											</div>
											<p className="text-muted-foreground font-mono text-[11px]">
												{area.code} · {area.categories?.length ?? 0} cat.
											</p>
										</button>
										{canManage && (
											<div className="flex shrink-0 items-center gap-1">
												<button
													type="button"
													aria-label={`Editar área ${area.name}`}
													onClick={() => onEditArea(area)}
													className="text-muted-foreground hover:text-foreground rounded p-1"
												>
													<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
												</button>
												<button
													type="button"
													aria-label={`Eliminar área ${area.name}`}
													onClick={() =>
														onRequestDelete({
															kind: 'area',
															id: area.id,
															label: area.name
														})
													}
													className="text-muted-foreground hover:text-destructive rounded p-1"
												>
													<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
												</button>
											</div>
										)}
									</li>
								)
							})}
						</ul>
					)}
				</CardContent>
			</Card>
		)
	}
)

CatalogAreasSidebar.displayName = 'CatalogAreasSidebar'
