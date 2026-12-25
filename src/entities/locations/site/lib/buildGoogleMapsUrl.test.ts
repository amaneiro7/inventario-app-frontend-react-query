import { describe, expect, it } from 'vitest'
import { buildGoogleMapsUrl } from './buildGoogleMapsUrl'

describe('buildGoogleMapsUrl', () => {
	it('prioritizes valid latitude/longitude coordinates over address', () => {
		const link = buildGoogleMapsUrl({
			latitude: 10.491016,
			longitude: -66.85412,
			address: 'Av. Francisco de Miranda',
			city: { name: 'Caracas' }
		})

		expect(link).toEqual({
			url: 'https://www.google.com/maps/search/?api=1&query=10.491016%2C-66.85412',
			mode: 'coordinates',
			coordinatesLabel: '10.491016, -66.85412'
		})
	})

	it('falls back to address + city + state + Venezuela when coordinates are incomplete or invalid', () => {
		const link = buildGoogleMapsUrl({
			latitude: 10.491016,
			longitude: null,
			address: 'Torre BNC, El Rosal',
			city: {
				name: 'Caracas',
				state: { name: 'Distrito Capital' } as never
			}
		})

		expect(link?.mode).toBe('address')
		expect(decodeURIComponent(link?.url ?? '')).toBe(
			'https://www.google.com/maps/search/?api=1&query=Torre BNC, El Rosal, Caracas, Distrito Capital, Venezuela'
		)
	})

	it('returns null when neither coordinates nor address/city are available', () => {
		expect(buildGoogleMapsUrl(null)).toBeNull()
		expect(buildGoogleMapsUrl({ address: '   ' })).toBeNull()
		expect(buildGoogleMapsUrl({ latitude: 95, longitude: -66.8 })).toBeNull()
	})
})
