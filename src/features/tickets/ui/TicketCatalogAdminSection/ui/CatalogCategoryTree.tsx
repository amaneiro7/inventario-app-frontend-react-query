import { memo } from 'react'
import { Edit3, Plus, Trash2 } from 'lucide-react'
import {
	TICKET_PRIORITY_LABELS,
	TICKET_ROUTING_MODE_LABELS,
	TICKET_TYPE_LABELS,
	TICKET_VISIBILITY_SCOPE_LABELS
} from '@/entities/ticket/domain/ticket.enums'
import type {
	TicketAreaDto,
	TicketCategoryDto,
	TicketTemplateDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import type { DeleteCatalogTarget } from '../model/useTicketCatalogAdmin'

interface CatalogCategoryTreeProps {
	activeArea: TicketAreaDto | null
	canManage: boolean
	onCreateCategory: () => void
	onEditCategory: (category: TicketCategoryDto) => void
	onCreateTemplate: (categoryId: string) => void
	onEditTemplate: (template: TicketTemplateDto, categoryId: string) => void
	onRequestDelete: (target: DeleteCatalogTarget) => void
}

/**
 * Árbol de categorías y plantillas pertenecientes al área de soporte seleccionada.
 */
export const CatalogCategoryTree = memo(
	({
		activeArea,
		canManage,
		onCreateCategory,
		onEditCategory,
		onCreateTemplate,
		onEditTemplate,
		onRequestDelete
	}: CatalogCategoryTreeProps) => {
		return (
			<Card>
				<CardContent className="space-y-4 p-5">
					{!activeArea ? (
						<p className="text-muted-foreground text-sm">
							Crea o selecciona un área para administrar sus categorías y plantillas.
						</p>
					) : (
						<>
							<div className="flex flex-wrap items-center justify-between gap-2">
								<div>
									<h3 className="text-base font-semibold">{activeArea.name}</h3>
									<p className="text-muted-foreground text-xs">
										{activeArea.description ||
											'Categorías y plantillas configuradas para esta área.'}
									</p>
								</div>
								{canManage && (
									<Button
										type="button"
										color="blue"
										size="content"
										buttonSize="small"
										text="Nueva categoría"
										onClick={onCreateCategory}
										icon={<Plus className="h-3.5 w-3.5" aria-hidden />}
									/>
								)}
							</div>

							{(activeArea.categories?.length ?? 0) === 0 ? (
								<p className="text-muted-foreground py-6 text-center text-xs">
									Esta área aún no tiene categorías.
								</p>
							) : (
								<div className="space-y-4">
									{(activeArea.categories ?? []).map(cat => (
										<div
											key={cat.id}
											className="border-border space-y-3 rounded-xl border p-4"
										>
											<div className="flex flex-wrap items-center justify-between gap-2">
												<div className="flex flex-wrap items-center gap-2">
													<h4 className="text-sm font-semibold">
														{cat.name}
													</h4>
													{cat.defaultUnidad?.name && (
														<Badge variant="info-soft" size="sm">
															Unidad: {cat.defaultUnidad.name}
														</Badge>
													)}
													{cat.isActive === false && (
														<Badge variant="neutral" size="sm">
															Inactiva
														</Badge>
													)}
												</div>
												{canManage && (
													<div className="flex items-center gap-2">
														<button
															type="button"
															onClick={() => onCreateTemplate(cat.id)}
															className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-medium hover:underline"
														>
															<Plus
																className="h-3.5 w-3.5"
																aria-hidden="true"
															/>
															Plantilla
														</button>
														<button
															type="button"
															aria-label={`Editar categoría ${cat.name}`}
															onClick={() => onEditCategory(cat)}
															className="text-muted-foreground hover:text-foreground rounded p-1"
														>
															<Edit3
																className="h-3.5 w-3.5"
																aria-hidden="true"
															/>
														</button>
														<button
															type="button"
															aria-label={`Eliminar categoría ${cat.name}`}
															onClick={() =>
																onRequestDelete({
																	kind: 'category',
																	id: cat.id,
																	label: cat.name
																})
															}
															className="text-muted-foreground hover:text-destructive rounded p-1"
														>
															<Trash2
																className="h-3.5 w-3.5"
																aria-hidden="true"
															/>
														</button>
													</div>
												)}
											</div>

											{(cat.templates?.length ?? 0) === 0 ? (
												<p className="text-muted-foreground text-xs">
													Sin plantillas registradas en esta categoría.
												</p>
											) : (
												<ul className="space-y-2">
													{(cat.templates ?? []).map(tpl => (
														<li
															key={tpl.id}
															className="border-border bg-muted/20 flex flex-wrap items-start justify-between gap-3 rounded-lg border p-3 text-xs"
														>
															<div className="min-w-0 space-y-1.5">
																<div className="flex flex-wrap items-center gap-1.5">
																	<span className="text-foreground font-semibold">
																		{tpl.name}
																	</span>
																	<Badge
																		variant="info-soft"
																		size="sm"
																	>
																		{
																			TICKET_TYPE_LABELS[
																				tpl.ticketType
																			]
																		}
																	</Badge>
																	<Badge
																		variant="neutral"
																		size="sm"
																	>
																		{
																			TICKET_PRIORITY_LABELS[
																				tpl.defaultPriority
																			]
																		}
																	</Badge>
																	<Badge
																		variant="neutral"
																		size="sm"
																	>
																		{
																			TICKET_ROUTING_MODE_LABELS[
																				tpl.routingMode
																			]
																		}
																	</Badge>
																	<Badge
																		variant="neutral"
																		size="sm"
																	>
																		{
																			TICKET_VISIBILITY_SCOPE_LABELS[
																				tpl.visibilityScope
																			]
																		}
																	</Badge>
																	{tpl.requiresApproval && (
																		<Badge
																			variant="warning-soft"
																			size="sm"
																		>
																			Aprobación
																		</Badge>
																	)}
																	{tpl.allowSelfClaim ===
																		false && (
																		<Badge
																			variant="warning-soft"
																			size="sm"
																		>
																			Solo asignación
																		</Badge>
																	)}
																	{tpl.allowSelfUnitCreation && (
																		<Badge
																			variant="neutral"
																			size="sm"
																		>
																			Propia unidad
																		</Badge>
																	)}
																	{tpl.isActive === false && (
																		<Badge
																			variant="danger-soft"
																			size="sm"
																		>
																			Inactiva
																		</Badge>
																	)}
																</div>
																{tpl.description && (
																	<p className="text-muted-foreground">
																		{tpl.description}
																	</p>
																)}
															</div>
															{canManage && (
																<div className="flex shrink-0 items-center gap-1">
																	<button
																		type="button"
																		aria-label={`Editar plantilla ${tpl.name}`}
																		onClick={() =>
																			onEditTemplate(
																				tpl,
																				cat.id
																			)
																		}
																		className="text-muted-foreground hover:text-foreground rounded p-1"
																	>
																		<Edit3
																			className="h-3.5 w-3.5"
																			aria-hidden="true"
																		/>
																	</button>
																	<button
																		type="button"
																		aria-label={`Eliminar plantilla ${tpl.name}`}
																		onClick={() =>
																			onRequestDelete({
																				kind: 'template',
																				id: tpl.id,
																				label: tpl.name
																			})
																		}
																		className="text-muted-foreground hover:text-destructive rounded p-1"
																	>
																		<Trash2
																			className="h-3.5 w-3.5"
																			aria-hidden="true"
																		/>
																	</button>
																</div>
															)}
														</li>
													))}
												</ul>
											)}
										</div>
									))}
								</div>
							)}
						</>
					)}
				</CardContent>
			</Card>
		)
	}
)

CatalogCategoryTree.displayName = 'CatalogCategoryTree'
