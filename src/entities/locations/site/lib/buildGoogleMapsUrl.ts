import { type SiteDto } from '../domain/dto/Site.dto'
import { SiteLatitude } from '../domain/value-object/SiteLatitude'
import { SiteLongitude } from '../domain/value-object/SiteLongitude'

export interface GoogleMapsLink {
	url: string
	mode: 'coordinates' | 'address'
	coordinatesLabel?: string
}

type SiteForMaps = {
	address?: string | null
	latitude?: number | string | null
	longitude?: number | string | null
	city?: Partial<SiteDto['city']> | null
}

const MAPS_SEARCH_BASE_URL = 'https://www.google.com/maps/search/?api=1&query='

export function buildGoogleMapsUrl(site?: SiteForMaps | null): GoogleMapsLink | null {
	if (!site) return null

	const lat = SiteLatitude.parse(site.latitude)
	const lng = SiteLongitude.parse(site.longitude)

	if (
		lat !== null &&
		lng !== null &&
		SiteLatitude.isValid(lat) &&
		SiteLongitude.isValid(lng)
	) {
		const coordinatesLabel = `${lat}, ${lng}`
		return {
			url: `${MAPS_SEARCH_BASE_URL}${encodeURIComponent(`${lat},${lng}`)}`,
			mode: 'coordinates',
			coordinatesLabel
		}
	}

	const addressPart = site.address?.trim()
	const cityName = site.city?.name?.trim()
	if (!addressPart && !cityName) return null

	const query = [addressPart, cityName, site.city?.state?.name?.trim(), 'Venezuela']
		.filter(Boolean)
		.join(', ')

	return {
		url: `${MAPS_SEARCH_BASE_URL}${encodeURIComponent(query)}`,
		mode: 'address'
	}
}
