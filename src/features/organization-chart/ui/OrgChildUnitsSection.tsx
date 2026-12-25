import { Badge } from '@/shared/ui/Badge'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { type OrgTreeNode } from '../model/buildOrgTree'

interface OrgChildUnitsSectionProps {
	childUnits: OrgTreeNode[]
	onSelectChildUnit: (child: OrgTreeNode) => void
}

export function OrgChildUnitsSection({
	childUnits,
	onSelectChildUnit
}: OrgChildUnitsSectionProps) {
	if (childUnits.length === 0) return null

	return (
		<DetailsBoxWrapper className="gap-3 p-4">
			<div className="flex items-center justify-between gap-2">
				<h3 className="text-foreground text-sm font-semibold">
					Unidades dependientes directas ({childUnits.length})
				</h3>
			</div>
			<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
				{childUnits.map(child => (
					<button
						key={child.id}
						type="button"
						onClick={() => onSelectChildUnit(child)}
						className="border-border/70 bg-background/70 hover:border-azul/60 hover:bg-azul/5 focus-visible:ring-azul-500 flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
					>
						<div className="flex w-full items-center justify-between gap-2">
							<Badge variant="info-soft" size="sm">
								{child.levelLabel}
							</Badge>
							{child.descendantCount > 0 && (
								<span className="text-muted-foreground font-mono text-[11px]">
									+{child.descendantCount} sub.
								</span>
							)}
						</div>
						<span className="text-foreground line-clamp-2 text-xs font-semibold">
							{child.name}
						</span>
						<div className="text-muted-foreground flex flex-wrap gap-x-2 text-[11px]">
							{child.codigoInterno && (
								<span className="font-mono">{child.codigoInterno}</span>
							)}
							{child.cargos.length > 0 && <span>{child.cargos.length} cargos</span>}
						</div>
					</button>
				))}
			</div>
		</DetailsBoxWrapper>
	)
}
