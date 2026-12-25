import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { type OrgTreeNode } from '../model/buildOrgTree'

interface OrgUnitHeaderCardProps {
	selectedUnit: OrgTreeNode
	sortedUnitCargos: OrgTreeNode['cargos']
	activeCargoFilter: string
	canEditUnidad: boolean
	canReadEmployees: boolean
	onSelectCargo: (cargoId: string) => void
	onClearCargoFilter: () => void
}

export function OrgUnitHeaderCard({
	selectedUnit,
	sortedUnitCargos,
	activeCargoFilter,
	canEditUnidad,
	canReadEmployees,
	onSelectCargo,
	onClearCargoFilter
}: OrgUnitHeaderCardProps) {
	return (
		<DetailsBoxWrapper data-tour="org-unit-detail" className="gap-3 p-4">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0 space-y-1.5">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="info-soft" size="sm">
							{selectedUnit.levelLabel}
						</Badge>
						<Badge
							variant={selectedUnit.isUnitActive ? 'success-soft' : 'danger-soft'}
							size="sm"
						>
							{selectedUnit.isUnitActive ? 'Activa' : 'Inactiva'}
						</Badge>
						{selectedUnit.codigoInterno && (
							<Badge variant="outline" size="sm" className="font-mono">
								Código: {selectedUnit.codigoInterno}
							</Badge>
						)}
						{selectedUnit.centroDeCosto && (
							<Badge variant="neutral" size="sm" className="font-mono">
								CC: {selectedUnit.centroDeCosto}
							</Badge>
						)}
					</div>
					<h2 className="text-foreground text-lg font-bold">{selectedUnit.name}</h2>
					{selectedUnit.fullChainLevels.length > 0 && (
						<p className="text-muted-foreground text-xs">
							{selectedUnit.fullChainLevels.join(' → ')}
						</p>
					)}
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{canEditUnidad && (
						<LinkAsButton
							to={`/form/unidad/edit/${selectedUnit.id}`}
							text="Editar unidad"
							color="blanco"
							buttonSize="small"
							icon={
								<Icon
									name="edit"
									aria-hidden="true"
									className="h-3.5 w-3.5"
								/>
							}
						/>
					)}
				</div>
			</div>

			{selectedUnit.cargos.length > 0 && (
				<div className="border-border/60 space-y-2 border-t pt-3">
					<div className="flex items-center justify-between gap-2">
						<span className="text-muted-foreground text-xs font-medium">
							Cargos asociados ({selectedUnit.cargos.length})
							{canReadEmployees && ' · Haz clic para filtrar personal'}
						</span>
						{activeCargoFilter && (
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="small"
								text="Todos los cargos"
								onClick={onClearCargoFilter}
							/>
						)}
					</div>
					<div className="flex flex-wrap gap-1.5">
						{sortedUnitCargos.map(cargo => {
							const isCargoSelected = activeCargoFilter === cargo.id
							return (
								<button
									key={cargo.id}
									type="button"
									aria-pressed={isCargoSelected}
									disabled={!canReadEmployees}
									onClick={() => onSelectCargo(cargo.id)}
									className={cn(
										'rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors disabled:cursor-default',
										isCargoSelected
											? 'border-azul bg-azul text-white dark:border-azul-500 dark:bg-azul-600'
											: 'border-border bg-muted/50 text-foreground hover:bg-muted'
									)}
								>
									{cargo.name}
								</button>
							)
						})}
					</div>
				</div>
			)}
		</DetailsBoxWrapper>
	)
}
