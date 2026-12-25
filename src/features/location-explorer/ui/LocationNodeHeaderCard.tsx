import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import {
	type LocationTreeNode,
	type LocationTreeNodeLevel
} from '../model/buildLocationTree'
import { type ExplorerCategoryScope } from '../model/useLocationExplorerDevices'

const LEVEL_LABELS: Record<LocationTreeNodeLevel, string> = {
	administrativeRegion: 'Región Administrativa',
	region: 'Región',
	state: 'Estado',
	city: 'Ciudad',
	site: 'Sede / Sitio',
	location: 'Ubicación'
}

interface LocationNodeHeaderCardProps {
	selectedNode: LocationTreeNode
	totalDevices: number
	isLoadingDevices: boolean
	canViewLocationDetail: boolean
	categoryScope: ExplorerCategoryScope
	hostnameSearch: string
	onSelectChildLocation: (child: LocationTreeNode) => void
	onCategoryScopeChange: (scope: ExplorerCategoryScope) => void
	onHostnameSearchChange: (value: string) => void
}

export function LocationNodeHeaderCard({
	selectedNode,
	totalDevices,
	isLoadingDevices,
	canViewLocationDetail,
	categoryScope,
	hostnameSearch,
	onSelectChildLocation,
	onCategoryScopeChange,
	onHostnameSearchChange
}: LocationNodeHeaderCardProps) {
	return (
		<DetailsBoxWrapper className="gap-3 p-4">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0 space-y-1">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="info-soft" size="sm">
							{LEVEL_LABELS[selectedNode.level]}
						</Badge>
						{selectedNode.typeOfSiteName && (
							<Badge variant="neutral" size="sm">
								{selectedNode.typeOfSiteName}
							</Badge>
						)}
						{selectedNode.subnet && (
							<Badge variant="outline" size="sm" className="font-mono">
								Subred: {selectedNode.subnet}
							</Badge>
						)}
					</div>
					<h2 className="text-foreground truncate text-lg font-bold">
						{selectedNode.label}
					</h2>
					{selectedNode.subtitle && (
						<p className="text-muted-foreground text-xs">{selectedNode.subtitle}</p>
					)}
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary" size="md" className="font-mono">
						{isLoadingDevices ? '...' : `${totalDevices} equipos`}
					</Badge>
					{canViewLocationDetail && selectedNode.level === 'location' && (
						<LinkAsButton
							to={`/location/${selectedNode.id}`}
							text="Ficha de ubicación"
							color="blanco"
							buttonSize="small"
							icon={
								<Icon
									name="mapPin"
									aria-hidden="true"
									className="h-3.5 w-3.5"
								/>
							}
						/>
					)}
				</div>
			</div>

			{selectedNode.level === 'site' && selectedNode.children.length > 1 && (
				<div className="border-border/60 flex flex-wrap items-center gap-1.5 border-t pt-2.5">
					<span className="text-muted-foreground mr-1 text-xs font-medium">
						Ubicaciones en esta sede:
					</span>
					{selectedNode.children.map(childLoc => (
						<Button
							key={childLoc.key}
							type="button"
							color="blanco"
							size="content"
							buttonSize="small"
							text={childLoc.label}
							onClick={() => onSelectChildLocation(childLoc)}
						/>
					))}
				</div>
			)}

			<div className="grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-2">
				<FloatingSelect
					id="explorer-category-scope"
					label="Tipo de dispositivo"
					value={categoryScope}
					onChange={event =>
						onCategoryScopeChange(event.target.value as ExplorerCategoryScope)
					}
				>
					<option value="computer">Equipos de computación</option>
					<option value="monitor">Monitores</option>
					<option value="printer">Impresoras</option>
					<option value="finantialPrinter">Impresoras financieras</option>
					<option value="parts">Partes y piezas</option>
					<option value="all">Todos los dispositivos</option>
				</FloatingSelect>

				<CompactInput
					id="explorer-hostname-search"
					type="search"
					label="Filtrar por hostname"
					placeholder="Ej. PC-CAJA-01..."
					value={hostnameSearch}
					onChange={onHostnameSearchChange}
				/>
			</div>
		</DetailsBoxWrapper>
	)
}
