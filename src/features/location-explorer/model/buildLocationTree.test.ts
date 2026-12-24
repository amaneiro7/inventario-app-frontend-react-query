import { describe, expect, it } from 'vitest'
import { type LocationDto } from '@/entities/locations/locations/domain/dto/Location.dto'
import { buildLocationTree } from './buildLocationTree'

const makeLocation = (overrides: {
	id: string
	name: string
	typeOfSiteId?: string
	typeOfSiteName?: string
	subnet?: string
	siteId?: string
	siteName?: string
	cityId?: string
	cityName?: string
	stateId?: string
	stateName?: string
	regionId?: string
	regionName?: string
	adminId?: string
	adminName?: string
}): LocationDto =>
	({
		id: overrides.id,
		name: overrides.name,
		typeOfSiteId: overrides.typeOfSiteId ?? '1',
		siteId: overrides.siteId ?? 'site-1',
		subnet: overrides.subnet ?? '10.10.1.0',
		locationStatusId: '1',
		agencyClassification: 'A',
		typeOfSite: {
			id: overrides.typeOfSiteId ?? '1',
			name: overrides.typeOfSiteName ?? 'Administrativa'
		},
		locationStatus: { id: '1', name: 'Activa' },
		ispLinks: [],
		createdAt: '',
		updatedAt: '',
		site: {
			id: overrides.siteId ?? 'site-1',
			name: overrides.siteName ?? 'Torre BNC',
			address: 'Av. Principal',
			cityId: overrides.cityId ?? 'city-1',
			city: {
				id: overrides.cityId ?? 'city-1',
				name: overrides.cityName ?? 'Caracas',
				stateId: overrides.stateId ?? 'state-1',
				state: {
					id: overrides.stateId ?? 'state-1',
					name: overrides.stateName ?? 'Distrito Capital',
					regionId: overrides.regionId ?? 'reg-1',
					region: {
						id: overrides.regionId ?? 'reg-1',
						name: overrides.regionName ?? 'Capital',
						administrativeRegionId: overrides.adminId ?? 'adm-1',
						administrativeRegion: {
							id: overrides.adminId ?? 'adm-1',
							name: overrides.adminName ?? 'Zona Centro'
						}
					}
				}
			}
		}
	}) as unknown as LocationDto

describe('buildLocationTree', () => {
	const sampleLocations: LocationDto[] = [
		makeLocation({
			id: 'loc-1',
			name: 'Piso 4 - Tecnología',
			subnet: '10.10.4.0',
			siteId: 'site-torre',
			siteName: 'Torre BNC'
		}),
		makeLocation({
			id: 'loc-2',
			name: 'Piso 5 - Finanzas',
			subnet: '10.10.5.0',
			siteId: 'site-torre',
			siteName: 'Torre BNC'
		}),
		makeLocation({
			id: 'loc-3',
			name: 'Agencia Valencia Centro',
			typeOfSiteId: '2',
			typeOfSiteName: 'Agencia',
			subnet: '10.20.1.0',
			siteId: 'site-val',
			siteName: 'Sede Valencia',
			cityId: 'city-val',
			cityName: 'Valencia',
			stateId: 'state-car',
			stateName: 'Carabobo'
		})
	]

	it('construye la jerarquía completa y asigna conteos y filtros por nivel', () => {
		const result = buildLocationTree(sampleLocations)

		expect(result.totalLocations).toBe(3)
		expect(result.roots).toHaveLength(1)
		const adminNode = result.roots[0]
		expect(adminNode.label).toBe('Zona Centro')
		expect(adminNode.locationCount).toBe(3)
		expect(adminNode.deviceFilter).toEqual({ administrativeRegionId: 'adm-1' })

		const torreSite = result.nodeByKey.get('site:site-torre')
		expect(torreSite?.locationCount).toBe(2)
		expect(torreSite?.children.map(c => c.label)).toEqual([
			'Piso 4 - Tecnología',
			'Piso 5 - Finanzas'
		])

		const valenciaSite = result.nodeByKey.get('site:site-val')
		expect(valenciaSite?.deviceFilter).toEqual({ locationId: 'loc-3' })
	})

	it('filtra por búsqueda de texto y subred, conservando ancestros para auto-expandir', () => {
		const result = buildLocationTree(sampleLocations, { searchTerm: '10.20.1' })

		expect(result.roots).toHaveLength(1)
		expect(result.nodeByKey.get('location:loc-3')?.label).toBe('Agencia Valencia Centro')
		expect(result.nodeByKey.has('location:loc-1')).toBe(false)
		expect(result.autoExpandKeys).toContain('administrativeRegion:adm-1')
		expect(result.autoExpandKeys).toContain('state:state-car')
		expect(result.autoExpandKeys).toContain('site:site-val')
	})

	it('filtra por tipoOfSiteId correctamente', () => {
		const result = buildLocationTree(sampleLocations, { typeOfSiteId: '2' })

		expect(result.totalLocations).toBe(1)
		expect(result.nodeByKey.has('location:loc-3')).toBe(true)
		expect(result.nodeByKey.has('location:loc-1')).toBe(false)
	})
})
