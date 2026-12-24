import { type Cargo } from '@/entities/employee/cargo/domain/dto/Cargo.dto'
import { type UnidadDto } from '@/entities/employee/unidad/domain/dto/Unidad.dto'
import { hierarchyLevelTranslations } from '@/entities/employee/unidad/infra/ui/hierarchyLevelTranslations'

export interface OrgTreeNode {
	id: string
	name: string
	level: number
	levelLabel: string
	centroDeCosto: string
	codigoInterno: string
	isUnitActive: boolean
	parentId: string | null
	cargos: Cargo[]
	fullChainLevels: string[]
	descendantCount: number
	children: OrgTreeNode[]
}

export interface BuildOrgTreeOptions {
	searchTerm?: string
	onlyActive?: boolean
}

export interface BuildOrgTreeResult {
	roots: OrgTreeNode[]
	nodeById: Map<string, OrgTreeNode>
	autoExpandIds: string[]
	totalUnits: number
	activeUnits: number
}

function normalizeText(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim()
}

export function resolveUnidadLevelLabel(level: number): string {
	return hierarchyLevelTranslations[level] ?? `Nivel ${level}`
}

interface MutableOrgNode {
	id: string
	name: string
	level: number
	levelLabel: string
	centroDeCosto: string
	codigoInterno: string
	isUnitActive: boolean
	parentId: string | null
	cargos: Cargo[]
	fullChainLevels: string[]
	children: MutableOrgNode[]
}

function freezeOrgNode(node: MutableOrgNode, visited: Set<string>): OrgTreeNode {
	if (visited.has(node.id)) {
		return {
			id: node.id,
			name: node.name,
			level: node.level,
			levelLabel: node.levelLabel,
			centroDeCosto: node.centroDeCosto,
			codigoInterno: node.codigoInterno,
			isUnitActive: node.isUnitActive,
			parentId: node.parentId,
			cargos: node.cargos,
			fullChainLevels: node.fullChainLevels,
			descendantCount: 0,
			children: []
		}
	}

	const nextVisited = new Set(visited)
	nextVisited.add(node.id)

	const frozenChildren = node.children
		.map(child => freezeOrgNode(child, nextVisited))
		.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, 'es'))

	const descendantCount = frozenChildren.reduce(
		(acc, child) => acc + 1 + child.descendantCount,
		0
	)

	return {
		id: node.id,
		name: node.name,
		level: node.level,
		levelLabel: node.levelLabel,
		centroDeCosto: node.centroDeCosto,
		codigoInterno: node.codigoInterno,
		isUnitActive: node.isUnitActive,
		parentId: node.parentId,
		cargos: node.cargos,
		fullChainLevels: node.fullChainLevels,
		descendantCount,
		children: frozenChildren
	}
}

function filterOrgNodes(
	nodes: OrgTreeNode[],
	normalizedSearch: string,
	onlyActive: boolean,
	autoExpandIds: Set<string>
): OrgTreeNode[] {
	const result: OrgTreeNode[] = []

	for (const node of nodes) {
		if (onlyActive && !node.isUnitActive) {
			// Si está inactiva, aún comprobamos descendientes activos para no perder ramas válidas
			const activeDescendants = filterOrgNodes(
				node.children,
				normalizedSearch,
				onlyActive,
				autoExpandIds
			)
			for (const descendant of activeDescendants) {
				result.push(descendant)
			}
			continue
		}

		const matchingChildren = filterOrgNodes(
			node.children,
			normalizedSearch,
			onlyActive,
			autoExpandIds
		)

		if (!normalizedSearch) {
			result.push({
				...node,
				children: matchingChildren
			})
			continue
		}

		const selfMatches =
			normalizeText(node.name).includes(normalizedSearch) ||
			normalizeText(node.codigoInterno).includes(normalizedSearch) ||
			normalizeText(node.centroDeCosto).includes(normalizedSearch) ||
			normalizeText(node.levelLabel).includes(normalizedSearch) ||
			node.cargos.some(cargo => normalizeText(cargo.name).includes(normalizedSearch))

		if (selfMatches || matchingChildren.length > 0) {
			if (matchingChildren.length > 0) {
				autoExpandIds.add(node.id)
			}
			result.push({
				...node,
				children:
					selfMatches && matchingChildren.length === 0 ? node.children : matchingChildren
			})
		}
	}

	return result
}

function indexOrgNodes(nodes: OrgTreeNode[], map: Map<string, OrgTreeNode>) {
	for (const node of nodes) {
		map.set(node.id, node)
		indexOrgNodes(node.children, map)
	}
}

/**
 * Construye el árbol jerárquico del organigrama empresarial a partir de `UnidadDto[]`
 * usando `parentId` y `level`, con soporte de filtrado y detección segura de ciclos/huérfanos.
 */
export function buildOrgTree(
	units: readonly UnidadDto[],
	options: BuildOrgTreeOptions = {}
): BuildOrgTreeResult {
	const rawMap = new Map<string, MutableOrgNode>()
	let activeUnits = 0

	for (const unit of units) {
		if (unit.isUnitActive) activeUnits += 1
		rawMap.set(unit.id, {
			id: unit.id,
			name: unit.name,
			level: unit.level,
			levelLabel: resolveUnidadLevelLabel(unit.level),
			centroDeCosto: unit.centroDeCosto ?? '',
			codigoInterno: unit.codigoInterno ?? '',
			isUnitActive: Boolean(unit.isUnitActive),
			parentId: unit.parentId ?? null,
			cargos: unit.cargos ?? [],
			fullChainLevels: unit.full_chain?.levels ?? [],
			children: []
		})
	}

	const rootMutable: MutableOrgNode[] = []
	for (const node of rawMap.values()) {
		if (node.parentId && node.parentId !== node.id && rawMap.has(node.parentId)) {
			rawMap.get(node.parentId)?.children.push(node)
		} else {
			rootMutable.push(node)
		}
	}

	const frozenRoots = rootMutable
		.map(root => freezeOrgNode(root, new Set()))
		.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, 'es'))

	const normalizedSearch = normalizeText(options.searchTerm ?? '')
	const onlyActive = Boolean(options.onlyActive)
	const autoExpandSet = new Set<string>()
	const roots = filterOrgNodes(frozenRoots, normalizedSearch, onlyActive, autoExpandSet)

	const nodeById = new Map<string, OrgTreeNode>()
	indexOrgNodes(roots, nodeById)

	return {
		roots,
		nodeById,
		autoExpandIds: Array.from(autoExpandSet),
		totalUnits: units.length,
		activeUnits
	}
}
