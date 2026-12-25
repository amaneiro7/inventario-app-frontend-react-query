import { type SiteDto, type SiteParams } from '../../domain/dto/Site.dto'
import { SiteAddress } from '../../domain/value-object/SiteAddress'
import { SiteLatitude } from '../../domain/value-object/SiteLatitude'
import { SiteLongitude } from '../../domain/value-object/SiteLongitude'
import { SiteName } from '../../domain/value-object/SiteName'

export interface DefaultSite extends SiteParams {
	stateId: SiteDto['city']['stateId']
	regionId: SiteDto['city']['state']['regionId']
	latitude?: string
	longitude?: string
	updatedAt?: string
}

export interface SiteErrors extends Record<string, string> {
	address: string
	name: string
	latitude: string
	longitude: string
}
export interface SiteRequired extends Record<string, boolean> {
	regionId: boolean
	stateId: boolean
	cityId: boolean
	address: boolean
	name: boolean
	latitude: boolean
	longitude: boolean
}
interface SiteDisabled extends Record<string, boolean> {
	regionId: boolean
	stateId: boolean
	cityId: boolean
	address: boolean
	name: boolean
	latitude: boolean
	longitude: boolean
}

interface State {
	formData: DefaultSite
	errors: SiteErrors
	required: SiteRequired
	disabled: SiteDisabled
}

export const initialSiteState: State = {
	formData: {
		id: undefined,
		regionId: '',
		stateId: '',
		cityId: '',
		address: '',
		name: '',
		latitude: '',
		longitude: '',
		updatedAt: undefined
	},
	errors: {
		name: '',
		address: '',
		latitude: '',
		longitude: ''
	},
	required: {
		regionId: false,
		stateId: false,
		cityId: true,
		address: true,
		name: true,
		latitude: false,
		longitude: false
	},
	disabled: {
		regionId: false,
		stateId: false,
		cityId: false,
		address: false,
		name: false,
		latitude: false,
		longitude: false
	}
}

export type Action =
	| { type: 'init'; payload: { formData: DefaultSite } }
	| { type: 'reset'; payload: { formData: DefaultSite } }
	| { type: 'regionId'; payload: { value: DefaultSite['regionId'] } }
	| { type: 'stateId'; payload: { value: DefaultSite['stateId'] } }
	| { type: 'cityId'; payload: { value: DefaultSite['cityId'] } }
	| { type: 'address'; payload: { value: DefaultSite['address'] } }
	| { type: 'name'; payload: { value: DefaultSite['name'] } }
	| { type: 'latitude'; payload: { value: string } }
	| { type: 'longitude'; payload: { value: string } }

function resolveCoordinatesValidation(latitude?: string, longitude?: string) {
	const hasLat = Boolean(latitude?.trim())
	const hasLng = Boolean(longitude?.trim())

	let latitudeError = ''
	if (hasLat && !SiteLatitude.isValid(latitude)) {
		latitudeError = SiteLatitude.invalidMessage()
	} else if (!hasLat && hasLng) {
		latitudeError = 'Si indicas longitud, debes completar también la latitud.'
	}

	let longitudeError = ''
	if (hasLng && !SiteLongitude.isValid(longitude)) {
		longitudeError = SiteLongitude.invalidMessage()
	} else if (hasLat && !hasLng) {
		longitudeError = 'Si indicas latitud, debes completar también la longitud.'
	}

	return {
		latitudeError,
		longitudeError,
		latitudeRequired: hasLng,
		longitudeRequired: hasLat
	}
}

export const siteFormReducer = (state: State, action: Action): State => {
	switch (action.type) {
		case 'reset':
		case 'init': {
			const coordsValidation = resolveCoordinatesValidation(
				action.payload.formData.latitude,
				action.payload.formData.longitude
			)
			return {
				...state,
				formData: { ...action.payload.formData },
				errors: {
					...state.errors,
					latitude: coordsValidation.latitudeError,
					longitude: coordsValidation.longitudeError
				},
				required: {
					...state.required,
					latitude: coordsValidation.latitudeRequired,
					longitude: coordsValidation.longitudeRequired
				}
			}
		}

		case 'name': {
			const name = action.payload.value
			return {
				...state,
				formData: { ...state.formData, name },
				errors: {
					...state.errors,
					name: SiteName.isValid(name) ? '' : SiteName.invalidMessage()
				}
			}
		}
		case 'address': {
			const address = action.payload.value
			return {
				...state,
				formData: { ...state.formData, address },
				errors: {
					...state.errors,
					address: SiteAddress.isValid(address) ? '' : SiteAddress.invalidMessage()
				}
			}
		}
		case 'latitude': {
			const latitude = action.payload.value
			const coordsValidation = resolveCoordinatesValidation(
				latitude,
				state.formData.longitude
			)
			return {
				...state,
				formData: { ...state.formData, latitude },
				errors: {
					...state.errors,
					latitude: coordsValidation.latitudeError,
					longitude: coordsValidation.longitudeError
				},
				required: {
					...state.required,
					latitude: coordsValidation.latitudeRequired,
					longitude: coordsValidation.longitudeRequired
				}
			}
		}
		case 'longitude': {
			const longitude = action.payload.value
			const coordsValidation = resolveCoordinatesValidation(
				state.formData.latitude,
				longitude
			)
			return {
				...state,
				formData: { ...state.formData, longitude },
				errors: {
					...state.errors,
					latitude: coordsValidation.latitudeError,
					longitude: coordsValidation.longitudeError
				},
				required: {
					...state.required,
					latitude: coordsValidation.latitudeRequired,
					longitude: coordsValidation.longitudeRequired
				}
			}
		}
		case 'regionId': {
			const regionId = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					stateId: '',
					cityId: '',
					regionId
				}
			}
		}
		case 'stateId': {
			const stateId = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					cityId: '',
					stateId
				}
			}
		}
		case 'cityId': {
			const cityId = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					cityId
				}
			}
		}
		default:
			return state
	}
}
