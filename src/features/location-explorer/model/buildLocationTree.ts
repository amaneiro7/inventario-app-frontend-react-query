import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { type LocationDto } from '@/entities/locations/locations/domain/dto/Location.dto'

export type LocationTreeNodeLevel =
	| 'administrativeRegion'
	| 'region'
	| 'state'
	| 'city'
	| 'site'
	| 'location'

export interface LocationTreeNode {
	key: string
	id: string
	level: LocationTreeNodeLevel
	label: string
	subtitle?: string
	subnet?: string
	typeOfSiteId?: string
	typeOfSiteName?: string
	locationStatusName?: string
	siteId?: string
	cityId?: string
	deviceFilter: Pick<
		DeviceBaseFilters,
		'administrativeRegionId' | 'regionId' | 'stateId' | 'cityId' | 'locationId'
	>
	childLocationIds: string[]
	locationCount: number
	children: LocationTreeNode[]
}

export interface BuildLocationTreeOptions {
	searchTerm?: string
	typeOfSiteId?: string
}

export interface BuildLocationTreeResult {
	roots: LocationTreeNode[]
	nodeByKey: Map<string, LocationTreeNode>
	autoExpandKeys: string[]
	totalLocations: number
}

function normalizeText(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim()
}

interface MutableNode {
	key: string
	id: string
	level: LocationTreeNodeLevel
	label: string
	subtitle?: string
	subnet?: string
	typeOfSiteId?: string
	typeOfSiteName?: string
	locationStatusName?: string
	siteId?: string
	cityId?: string
	deviceFilter: LocationTreeNode['deviceFilter']
	childLocationIds: Set<string>
	childrenMap: Map<string, MutableNode>
}

function ensureChild(
	parentMap: Map<string, MutableNode>,
	init: Omit<MutableNode, 'childLocationIds' | 'childrenMap'>
): MutableNode {
	const existing = parentMap.get(init.key)
	if (existing) {
		return existing
	}
	const created: MutableNode = {
		...init,
		childLocationIds: new Set<string>(),
		childrenMap: new Map<string, MutableNode>()
	}
	parentMap.set(init.key, created)
	return created
}

function freezeNode(node: MutableNode): LocationTreeNode {
	const children = Array.from(node.childrenMap.values())
		.map(freezeNode)
		.sort((a, b) => a.label.localeCompare(b.label, 'es'))

	const childLocationIds = Array.from(node.childLocationIds)

	return {
		key: node.key,
		id: node.id,
		level: node.level,
		label: node.label,
		subtitle: node.subtitle,
		subnet: node.subnet,
		typeOfSiteId: node.typeOfSiteId,
		typeOfSiteName: node.typeOfSiteName,
		locationStatusName: node.locationStatusName,
		siteId: node.siteId,
		cityId: node.cityId,
		deviceFilter:
			node.level === 'site' && childLocationIds.length === 1
				? { locationId: childLocationIds[0] }
				: node.deviceFilter,
		childLocationIds,
		locationCount: childLocationIds.length,
		children
	}
}

function filterTreeBySearch(
	nodes: LocationTreeNode[],
	normalizedSearch: string,
	expandedKeys: Set<string>
): LocationTreeNode[] {
	if (!normalizedSearch) return nodes

	const filtered: LocationTreeNode[] = []

	for (const node of nodes) {
		const selfMatches =
			normalizeText(node.label).includes(normalizedSearch) ||
			(node.subtitle ? normalizeText(node.subtitle).includes(normalizedSearch) : false) ||
			(node.subnet ? normalizeText(node.subnet).includes(normalizedSearch) : false)

		const matchingChildren = filterTreeBySearch(node.children, normalizedSearch, expandedKeys)

		if (selfMatches || matchingChildren.length > 0) {
			if (matchingChildren.length > 0) {
				expandedKeys.add(node.key)
			}
			filtered.push({
				...node,
				children: selfMatches && matchingChildren.length === 0 ? node.children : matchingChildren
			})
		}
	}

	return filtered
}

function indexNodes(nodes: LocationTreeNode[], map: Map<string, LocationTreeNode>) {
	for (const node of nodes) {
		map.set(node.key, node)
		indexNodes(node.children, map)
	}
}

/**
 * Construye un árbol jerárquico de ubicaciones (Región Administrativa -> Región -> Estado -> Ciudad -> Sitio -> Ubicación)
 * compatible con exploración tipo System Center.
 */
export function buildLocationTree(
	locations: readonly LocationDto[],
	options: BuildLocationTreeOptions = {}
): BuildLocationTreeResult {
	const rootsMap = new Map<string, MutableNode>()
	const activeTypeFilter = options.typeOfSiteId?.trim() || ''

	let matchedLocationsCount = 0

	for (const loc of locations) {
		if (activeTypeFilter && loc.typeOfSiteId !== activeTypeFilter) {
			continue
		}
		matchedLocationsCount += 1

		const site = loc.site
		const city = site?.city
		const state = city?.state
		const region = state?.region
		const adminRegion = region?.administrativeRegion

		const adminId = adminRegion?.id ?? region?.administrativeRegionId ?? 'sin-zona'
		const adminName = adminRegion?.name ?? 'Sin Región Administrativa'
		const adminNode = ensureChild(rootsMap, {
			key: `administrativeRegion:${adminId}`,
			id: adminId,
			level: 'administrativeRegion',
			label: adminName,
			deviceFilter: adminRegion?.id ? { administrativeRegionId: adminRegion.id } : {}
		})
		adminNode.childLocationIds.add(loc.id)

		const regionId = region?.id ?? state?.regionId ?? `sin-region-${adminId}`
		const regionName = region?.name ?? 'Sin Región'
		const regionNode = ensureChild(adminNode.childrenMap, {
			key: `region:${regionId}`,
			id: regionId,
			level: 'region',
			label: regionName,
			deviceFilter: region?.id ? { regionId: region.id } : adminNode.deviceFilter
		})
		regionNode.childLocationIds.add(loc.id)

		const stateId = state?.id ?? city?.stateId ?? `sin-estado-${regionId}`
		const stateName = state?.name ?? 'Sin Estado'
		const stateNode = ensureChild(regionNode.childrenMap, {
			key: `state:${stateId}`,
			id: stateId,
			level: 'state',
			label: stateName,
			deviceFilter: state?.id ? { stateId: state.id } : regionNode.deviceFilter
		})
		stateNode.childLocationIds.add(loc.id)

		const cityId = city?.id ?? site?.cityId ?? `sin-ciudad-${stateId}`
		const cityName = city?.name ?? 'Sin Ciudad'
		const cityNode = ensureChild(stateNode.childrenMap, {
			key: `city:${cityId}`,
			id: cityId,
			level: 'city',
			label: cityName,
			cityId: city?.id,
			deviceFilter: city?.id ? { cityId: city.id } : stateNode.deviceFilter
		})
		cityNode.childLocationIds.add(loc.id)

		const siteId = site?.id ?? loc.siteId ?? `sin-sitio-${cityId}`
		const siteName = site?.name ?? 'Sin Sitio'
		const siteNode = ensureChild(cityNode.childrenMap, {
			key: `site:${siteId}`,
			id: siteId,
			level: 'site',
			label: siteName,
			subtitle: site?.address || undefined,
			siteId: site?.id ?? loc.siteId,
			cityId: city?.id,
			deviceFilter: city?.id ? { cityId: city.id } : cityNode.deviceFilter
		})
		siteNode.childLocationIds.add(loc.id)

		const locNode = ensureChild(siteNode.childrenMap, {
			key: `location:${loc.id}`,
			id: loc.id,
			level: 'location',
			label: loc.name,
			subtitle: loc.typeOfSite?.name,
			subnet: loc.subnet || undefined,
			typeOfSiteId: loc.typeOfSiteId,
			typeOfSiteName: loc.typeOfSite?.name,
			locationStatusName: loc.locationStatus?.name,
			siteId: loc.siteId,
			cityId: city?.id,
			deviceFilter: { locationId: loc.id }
		})
		locNode.childLocationIds.add(loc.id)
	}

	const rawRoots = Array.from(rootsMap.values())
		.map(freezeNode)
		.sort((a, b) => a.label.localeCompare(b.label, 'es'))

	const normalizedSearch = normalizeText(options.searchTerm ?? '')
	const expandedKeys = new Set<string>()
	const roots = filterTreeBySearch(rawRoots, normalizedSearch, expandedKeys)

	const nodeByKey = new Map<string, LocationTreeNode>()
	indexNodes(roots, nodeByKey)

	return {
		roots,
		nodeByKey,
		autoExpandKeys: Array.from(expandedKeys),
		totalLocations: matchedLocationsCount
	}
}
