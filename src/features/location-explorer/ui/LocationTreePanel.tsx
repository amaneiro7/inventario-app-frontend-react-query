import { memo } from 'react'
import { ChevronRight } from 'lucide-react'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon, type IconName } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import {
	type LocationTreeNode,
	type LocationTreeNodeLevel
} from '../model/buildLocationTree'

const LEVEL_ICON_MAP: Record<LocationTreeNodeLevel, IconName> = {
	administrativeRegion: 'flag',
	region: 'map',
	state: 'mapPin',
	city: 'building',
	site: 'building2',
	location: 'server'
}

interface LocationTreePanelProps {
	roots: LocationTreeNode[]
	totalLocations: number
	selectedKey: string | null
	expandedKeys: Set<string>
	searchTerm: string
	typeOfSiteId: string
	isLoading: boolean
	isError: boolean
	onSearchChange: (value: string) => void
	onTypeOfSiteChange: (value: string) => void
	onToggleExpand: (key: string) => void
	onExpandAll: () => void
	onCollapseAll: () => void
	onSelectNode: (node: LocationTreeNode) => void
	onRetry: () => void
}

interface TreeBranchProps {
	node: LocationTreeNode
	depth: number
	selectedKey: string | null
	expandedKeys: Set<string>
	onToggleExpand: (key: string) => void
	onSelectNode: (node: LocationTreeNode) => void
}

const TreeBranch = memo(
	({
		node,
		depth,
		selectedKey,
		expandedKeys,
		onToggleExpand,
		onSelectNode
	}: TreeBranchProps) => {
		const hasChildren = node.children.length > 0
		const isExpanded = expandedKeys.has(node.key)
		const isSelected = selectedKey === node.key
		const iconName = LEVEL_ICON_MAP[node.level]

		return (
			<li>
				<div
					className={cn(
						'flex items-center gap-1 rounded-md py-1 pr-1.5 transition-colors',
						isSelected
							? 'bg-azul/10 text-azul dark:bg-azul/20 dark:text-azul-300 font-semibold'
							: 'hover:bg-muted/70 text-foreground'
					)}
					style={{ paddingLeft: `${depth * 14 + 4}px` }}
				>
					{hasChildren ? (
						<button
							type="button"
							aria-expanded={isExpanded}
							aria-label={`${isExpanded ? 'Contraer' : 'Expandir'} ${node.label}`}
							onClick={() => onToggleExpand(node.key)}
							className="text-muted-foreground hover:text-foreground hover:bg-muted flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded transition-colors"
						>
							<ChevronRight
								aria-hidden="true"
								className={cn(
									'h-3.5 w-3.5 transition-transform duration-150',
									isExpanded && 'rotate-90'
								)}
							/>
						</button>
					) : (
						<span className="h-6 w-6 shrink-0" aria-hidden="true" />
					)}

					<button
						type="button"
						aria-pressed={isSelected}
						onClick={() => {
							onSelectNode(node)
							if (hasChildren && !isExpanded) {
								onToggleExpand(node.key)
							}
						}}
						className="focus-visible:ring-azul-500 flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded px-1 py-0.5 text-left text-xs focus-visible:ring-2 focus-visible:outline-none"
					>
						<span className="flex min-w-0 items-center gap-1.5">
							<Icon
								name={iconName}
								aria-hidden="true"
								className={cn(
									'h-3.5 w-3.5 shrink-0',
									isSelected
										? 'text-azul dark:text-azul-300'
										: 'text-muted-foreground'
								)}
							/>
							<span className="whitespace-nowrap" title={node.label}>
								{node.label}
							</span>
						</span>
						{node.level !== 'location' && (
							<Badge variant="neutral" size="sm" className="shrink-0 font-mono text-[10px]">
								{node.locationCount}
							</Badge>
						)}
					</button>
				</div>

				{hasChildren && isExpanded && (
					<ul className="space-y-0.5">
						{node.children.map(child => (
							<TreeBranch
								key={child.key}
								node={child}
								depth={depth + 1}
								selectedKey={selectedKey}
								expandedKeys={expandedKeys}
								onToggleExpand={onToggleExpand}
								onSelectNode={onSelectNode}
							/>
						))}
					</ul>
				)}
			</li>
		)
	}
)

TreeBranch.displayName = 'TreeBranch'

export const LocationTreePanel = memo(
	({
		roots,
		totalLocations,
		selectedKey,
		expandedKeys,
		searchTerm,
		typeOfSiteId,
		isLoading,
		isError,
		onSearchChange,
		onTypeOfSiteChange,
		onToggleExpand,
		onExpandAll,
		onCollapseAll,
		onSelectNode,
		onRetry
	}: LocationTreePanelProps) => {
		return (
			<DetailsBoxWrapper data-tour="location-tree" className="h-fit min-w-0 gap-3 p-3.5">
				<div className="flex items-center justify-between gap-2">
					<div className="flex items-center gap-2">
						<Icon
							name="layers"
							aria-hidden="true"
							className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
						/>
						<h2 className="text-foreground text-sm font-semibold">
							Jerarquía de Ubicaciones
						</h2>
					</div>
					<Badge variant="info-soft" size="sm" className="font-mono">
						{totalLocations}
					</Badge>
				</div>

				<div className="space-y-2">
					<CompactInput
						id="location-tree-search"
						type="search"
						label="Buscar en el árbol"
						placeholder="Estado, ciudad, sede o subred..."
						value={searchTerm}
						onChange={onSearchChange}
					/>

					<FloatingSelect
						id="location-tree-type-filter"
						label="Tipo de sitio"
						value={typeOfSiteId}
						onChange={event => onTypeOfSiteChange(event.target.value)}
					>
						<option value="">Todos los sitios</option>
						<option value={TypeOfSiteOptions.AGENCY}>Agencias</option>
						<option value={TypeOfSiteOptions.ADMINISTRATIVE}>
							Sedes Administrativas
						</option>
						<option value={TypeOfSiteOptions.ALMACEN}>Almacén</option>
					</FloatingSelect>

					<div className="flex items-center justify-end gap-1.5">
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Expandir"
							onClick={onExpandAll}
						/>
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Contraer"
							onClick={onCollapseAll}
						/>
					</div>
				</div>

				<nav
					aria-label="Árbol jerárquico de ubicaciones"
					className="border-border/60 bg-background/50 max-h-[62vh] min-h-56 overflow-auto rounded-lg border p-1.5"
				>
					{isLoading ? (
						<div className="space-y-2 p-2" aria-label="Cargando árbol de ubicaciones">
							{Array.from({ length: 8 }).map((_, index) => (
								<div
									key={index}
									className="bg-muted h-6 animate-pulse rounded-md"
								/>
							))}
						</div>
					) : isError ? (
						<div className="space-y-2 p-3 text-center text-xs">
							<p className="text-destructive">
								No se pudieron cargar las ubicaciones.
							</p>
							<Button
								type="button"
								color="blancoRed"
								size="content"
								buttonSize="small"
								text="Reintentar"
								onClick={onRetry}
							/>
						</div>
					) : roots.length === 0 ? (
						<p className="text-muted-foreground p-4 text-center text-xs">
							No hay ubicaciones que coincidan con el filtro aplicado.
						</p>
					) : (
						<ul className="w-max min-w-full space-y-0.5">
							{roots.map(root => (
								<TreeBranch
									key={root.key}
									node={root}
									depth={0}
									selectedKey={selectedKey}
									expandedKeys={expandedKeys}
									onToggleExpand={onToggleExpand}
									onSelectNode={onSelectNode}
								/>
							))}
						</ul>
					)}
				</nav>
			</DetailsBoxWrapper>
		)
	}
)

LocationTreePanel.displayName = 'LocationTreePanel'
