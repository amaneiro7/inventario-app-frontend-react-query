import { memo } from 'react'
import type {
	TicketAreaDto,
	TicketTemplateDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'
import { Icon } from '@/shared/ui/icon/Icon'
import { Input } from '@/shared/ui/Input/Input'
import type { ModeTicketCreateModal } from '../index'

interface TicketCatalogStepProps {
	mode: ModeTicketCreateModal
	catalogSearch: string
	isCatalogLoading: boolean
	areas: TicketAreaDto[]
	filteredAreas: TicketAreaDto[]
	activeAreaId: string
	onSearchChange: (value: string) => void
	onSelectArea: (areaId: string) => void
	onSelectTemplate: (
		areaName: string,
		categoryName: string,
		template: TicketTemplateDto
	) => void
}

/**
 * Paso de selección de servicio/plantilla dentro del catálogo de soporte.
 */
export const TicketCatalogStep = memo(
	({
		mode,
		catalogSearch,
		isCatalogLoading,
		areas,
		filteredAreas,
		activeAreaId,
		onSearchChange,
		onSelectArea,
		onSelectTemplate
	}: TicketCatalogStepProps) => {
		return (
			<div data-tour="ticket-form-catalog" className="space-y-5">
				<Input
					id="ticket-catalog-search"
					name="catalogSearch"
					type="search"
					label="Buscar servicio o solicitud"
					placeholder="Ej. VPN, impresora, acceso..."
					value={catalogSearch}
					leftIcon={
						<Icon
							name="search"
							className="text-muted-foreground h-4 w-4"
							aria-hidden="true"
						/>
					}
					onChange={event => onSearchChange(event.target.value)}
				/>

				{isCatalogLoading ? (
					<p className="text-muted-foreground py-8 text-center text-sm">
						Cargando catálogo de servicios...
					</p>
				) : areas.length === 0 ? (
					<p className="text-muted-foreground py-8 text-center text-sm">
						No hay servicios disponibles en el catálogo en este momento.
					</p>
				) : (
					<>
						{!catalogSearch.trim() && (
							<fieldset className="flex flex-wrap gap-2">
								<legend className="sr-only">Áreas de atención</legend>
								{areas.map(area => {
									const isActive = area.id === activeAreaId
									return (
										<button
											key={area.id}
											type="button"
											aria-pressed={isActive}
											onClick={() => onSelectArea(area.id)}
											className={cn(
												'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
												isActive
													? 'border-azul bg-azul text-white dark:border-azul-400'
													: 'border-border bg-background hover:bg-muted'
											)}
										>
											{area.name}
										</button>
									)
								})}
							</fieldset>
						)}

						{filteredAreas.length === 0 ? (
							<p className="text-muted-foreground py-6 text-center text-sm">
								No se encontraron solicitudes que coincidan con «{catalogSearch}».
							</p>
						) : (
							<div className="space-y-5">
								{filteredAreas.map(area => (
									<div key={area.id} className="space-y-4">
										{catalogSearch.trim() && (
											<h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
												{area.name}
											</h3>
										)}
										{(area.categories ?? []).map(category => (
											<div key={category.id} className="space-y-2.5">
												<h4 className="text-foreground text-sm font-semibold">
													{category.name}
												</h4>
												<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
													{(category.templates ?? []).map(tpl => (
														<button
															key={tpl.id}
															type="button"
															onClick={() =>
																onSelectTemplate(
																	area.name,
																	category.name,
																	tpl
																)
															}
															className="border-border bg-background hover:border-azul/50 hover:bg-muted/40 flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors"
														>
															<div className="flex w-full items-start justify-between gap-2">
																<span className="text-foreground text-sm font-semibold">
																	{tpl.name}
																</span>
																{mode === 'console' && (
																	<Badge
																		variant="info-soft"
																		size="sm"
																	>
																		{tpl.ticketType ===
																		'INCIDENT'
																			? 'Incidente'
																			: 'Requerimiento'}
																	</Badge>
																)}
															</div>
															{tpl.description && (
																<p className="text-muted-foreground line-clamp-2 text-xs">
																	{tpl.description}
																</p>
															)}
															<div className="flex flex-wrap gap-1.5 pt-1">
																{tpl.requiresApproval && (
																	<Badge
																		variant="warning-soft"
																		size="sm"
																		icon={
																			<Icon
																				name="shieldAlert"
																				className="h-3 w-3"
																				aria-hidden="true"
																			/>
																		}
																	>
																		Requiere aprobación
																	</Badge>
																)}
																{tpl.requiresDevice && (
																	<Badge
																		variant="neutral"
																		size="sm"
																		icon={
																			<Icon
																				name="monitor"
																				className="h-3 w-3"
																				aria-hidden="true"
																			/>
																		}
																	>
																		Equipo
																	</Badge>
																)}
																{tpl.requiresLocation && (
																	<Badge
																		variant="neutral"
																		size="sm"
																		icon={
																			<Icon
																				name="mapPin"
																				className="h-3 w-3"
																				aria-hidden="true"
																			/>
																		}
																	>
																		Ubicación
																	</Badge>
																)}
															</div>
														</button>
													))}
												</div>
											</div>
										))}
									</div>
								))}
							</div>
						)}
					</>
				)}
			</div>
		)
	}
)

TicketCatalogStep.displayName = 'TicketCatalogStep'
