import { memo } from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { type OrgTreeNode } from '../model/buildOrgTree'

interface OrgTreePanelProps {
	roots: OrgTreeNode[]
	totalUnits: number
	activeUnits: number
	selectedId: string | null
	expandedIds: Set<string>
	searchTerm: string
	onlyActive: boolean
	isLoading: boolean
	isError: boolean
	onSearchChange: (value: string) => void
	onOnlyActiveChange: (value: boolean) => void
	onToggleExpand: (id: string) => void
	onExpandAll: () => void
	onCollapseAll: () => void
	onSelectNode: (node: OrgTreeNode) => void
	onRetry: () => void
}

interface OrgTreeBranchProps {
	node: OrgTreeNode
	depth: number
	selectedId: string | null
	expandedIds: Set<string>
	onToggleExpand: (id: string) => void
	onSelectNode: (node: OrgTreeNode) => void
}

const OrgTreeBranch = memo(
	({
		node,
		depth,
		selectedId,
		expandedIds,
		onToggleExpand,
		onSelectNode
	}: OrgTreeBranchProps) => {
		const hasChildren = node.children.length > 0
		const isExpanded = expandedIds.has(node.id)
		const isSelected = selectedId === node.id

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
							aria-label={`${isExpanded ? 'Contraer' : 'Expandir'} ${node.name}`}
							onClick={() => onToggleExpand(node.id)}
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
								onToggleExpand(node.id)
							}
						}}
						className="focus-visible:ring-azul-500 flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded px-1 py-0.5 text-left text-xs focus-visible:ring-2 focus-visible:outline-none"
					>
						<span className="flex min-w-0 items-center gap-1.5">
							<Icon
								name="building"
								aria-hidden="true"
								className={cn(
									'h-3.5 w-3.5 shrink-0',
									isSelected
										? 'text-azul dark:text-azul-300'
										: 'text-muted-foreground'
								)}
							/>
							<span
								className="whitespace-nowrap"
								title={`${node.levelLabel}: ${node.name}`}
							>
								{node.name}
							</span>
						</span>
						<span className="flex shrink-0 items-center gap-1">
							{!node.isUnitActive && (
								<Badge variant="danger-soft" size="sm" className="text-[10px]">
									Inactiva
								</Badge>
							)}
							{node.descendantCount > 0 && (
								<Badge
									variant="neutral"
									size="sm"
									className="font-mono text-[10px]"
								>
									{node.descendantCount}
								</Badge>
							)}
						</span>
					</button>
				</div>

				{hasChildren && isExpanded && (
					<ul className="space-y-0.5">
						{node.children.map(child => (
							<OrgTreeBranch
								key={child.id}
								node={child}
								depth={depth + 1}
								selectedId={selectedId}
								expandedIds={expandedIds}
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

OrgTreeBranch.displayName = 'OrgTreeBranch'

export const OrgTreePanel = memo(
	({
		roots,
		totalUnits,
		activeUnits,
		selectedId,
		expandedIds,
		searchTerm,
		onlyActive,
		isLoading,
		isError,
		onSearchChange,
		onOnlyActiveChange,
		onToggleExpand,
		onExpandAll,
		onCollapseAll,
		onSelectNode,
		onRetry
	}: OrgTreePanelProps) => {
		return (
			<DetailsBoxWrapper data-tour="org-tree" className="h-fit min-w-0 gap-3 p-3.5">
				<div className="flex items-center justify-between gap-2">
					<div className="flex items-center gap-2">
						<Icon
							name="building2"
							aria-hidden="true"
							className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
						/>
						<h2 className="text-foreground text-sm font-semibold">
							Estructura Organizacional
						</h2>
					</div>
					<Badge variant="info-soft" size="sm" className="font-mono">
						{activeUnits}/{totalUnits}
					</Badge>
				</div>

				<div className="space-y-2">
					<CompactInput
						id="org-tree-search"
						type="search"
						label="Buscar unidad o cargo"
						placeholder="Gerencia, código, centro de costo..."
						value={searchTerm}
						onChange={onSearchChange}
					/>

					<div className="flex flex-wrap items-center justify-between gap-2">
						<label className="text-foreground flex cursor-pointer items-center gap-1.5 text-xs">
							<input
								type="checkbox"
								checked={onlyActive}
								onChange={event => onOnlyActiveChange(event.target.checked)}
								className="accent-azul h-3.5 w-3.5 cursor-pointer rounded"
							/>
							<span>Solo activas</span>
						</label>

						<div className="flex items-center gap-1.5">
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
				</div>

				<nav
					aria-label="Organigrama de unidades"
					className="border-border/60 bg-background/50 max-h-[62vh] min-h-56 overflow-auto rounded-lg border p-1.5"
				>
					{isLoading ? (
						<div className="space-y-2 p-2" aria-label="Cargando organigrama">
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
								No se pudo cargar el organigrama de unidades.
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
							No hay unidades que coincidan con el filtro aplicado.
						</p>
					) : (
						<ul className="w-max min-w-full space-y-0.5">
							{roots.map(root => (
								<OrgTreeBranch
									key={root.id}
									node={root}
									depth={0}
									selectedId={selectedId}
									expandedIds={expandedIds}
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

OrgTreePanel.displayName = 'OrgTreePanel'
