import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { InvalidArgumentError } from '@/entities/shared/domain/value-objects/InvalidArgumentError'
import { type SiteParams, type SitePrimitives } from '../dto/Site.dto'
import { CityId } from '@/entities/locations/city/domain/value-object/CityId'
import { SiteName } from '../value-object/SiteName'
import { SiteAddress } from '../value-object/SiteAddress'
import { SiteLatitude } from '../value-object/SiteLatitude'
import { SiteLongitude } from '../value-object/SiteLongitude'

export class Site {
	constructor(
		private readonly name: SiteName,
		private readonly cityId: CityId,
		private readonly address: SiteAddress,
		private readonly latitude?: SiteLatitude,
		private readonly longitude?: SiteLongitude
	) {}

	public static create(params: SiteParams): Site {
		const latitude =
			params.latitude !== undefined ? new SiteLatitude(params.latitude) : undefined
		const longitude =
			params.longitude !== undefined ? new SiteLongitude(params.longitude) : undefined

		const hasLat = latitude?.value !== null && latitude?.value !== undefined
		const hasLng = longitude?.value !== null && longitude?.value !== undefined
		if (hasLat !== hasLng) {
			throw new InvalidArgumentError(
				'Debes indicar tanto la latitud como la longitud, o dejar ambas vacías.'
			)
		}

		return new Site(
			new SiteName(params.name),
			new CityId(params.cityId),
			new SiteAddress(params.address),
			latitude,
			longitude
		)
	}

	get nameValue(): Primitives<SiteName> {
		return this.name.value
	}

	get cityValue(): Primitives<CityId> {
		return this.cityId.value
	}

	get addressValue(): Primitives<SiteAddress> {
		return this.address.value
	}

	get latitudeValue(): number | null | undefined {
		return this.latitude?.value
	}

	get longitudeValue(): number | null | undefined {
		return this.longitude?.value
	}

	toPrimitives(): SitePrimitives {
		return {
			name: this.nameValue,
			cityId: this.cityValue,
			address: this.addressValue,
			...(this.latitude !== undefined ? { latitude: this.latitude.value } : {}),
			...(this.longitude !== undefined ? { longitude: this.longitude.value } : {})
		}
	}
}
