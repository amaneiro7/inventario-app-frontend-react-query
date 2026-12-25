import { lazy, memo } from 'react'
import { ExternalLink, MapPin } from 'lucide-react'
import { Input } from '@/shared/ui/Input/Input'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import {
	type Action,
	type SiteErrors,
	type DefaultSite,
	type SiteRequired
} from '@/entities/locations/site/infra/reducers/siteFormReducer'
import { buildGoogleMapsUrl } from '@/entities/locations/site/lib/buildGoogleMapsUrl'

const RegionCombobox = lazy(() =>
	import('@/entities/locations/region/infra/ui/RegionComboBox').then(m => ({
		default: m.RegionCombobox
	}))
)
const StateCombobox = lazy(() =>
	import('@/entities/locations/state/infra/ui/StateComboBox').then(m => ({
		default: m.StateCombobox
	}))
)
const CityCombobox = lazy(() =>
	import('@/entities/locations/city/infra/ui/CityComboBox').then(m => ({
		default: m.CityCombobox
	}))
)
const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface SiteInputsProps {
	formData: DefaultSite
	errors: SiteErrors
	required: SiteRequired
	mode: FormMode
	isLoading: boolean
	canEdit: boolean
	handleChange: (name: Action['type'], value: string | number) => void
}

export const SiteInputs = memo(
	({ errors, mode, required, canEdit, formData, isLoading, handleChange }: SiteInputsProps) => {
		const coordsPreview = buildGoogleMapsUrl({
			latitude: formData.latitude,
			longitude: formData.longitude
		})

		return (
			<>
				<RegionCombobox
					value={formData.regionId}
					handleChange={(_name, value) => handleChange('regionId', value)}
					name="regionId"
					isLoading={isLoading}
					required={required.regionId}
					readonly={mode === 'edit' || !canEdit}
				/>
				<StateCombobox
					value={formData.stateId}
					handleChange={(_name, value) => handleChange('stateId', value)}
					name="stateId"
					isLoading={isLoading}
					regionId={formData.regionId}
					required={required.stateId}
					readonly={mode === 'edit' || !canEdit}
				/>
				<CityCombobox
					value={formData.cityId}
					handleChange={(_name, value) => handleChange('cityId', value)}
					name="cityId"
					isLoading={isLoading}
					regionId={formData.regionId}
					stateId={formData.stateId}
					required={required.stateId}
					readonly={mode === 'edit' || !canEdit}
				/>
				<div className="flex items-start gap-2">
					<Input
						id="site-address"
						value={formData.address}
						name="address"
						isLoading={isLoading}
						label="Dirección del sitio"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('address', e.target.value)
						}
						error={!!errors?.address}
						errorMessage={errors?.address}
						required={required.address}
						readOnly={!canEdit}
					/>
					<HelpTooltip text="Dirección física completa donde se ubica el inmueble o edificio." />
				</div>
				<div className="flex items-start gap-2">
					<Input
						id="site-name"
						value={formData.name}
						name="name"
						isLoading={isLoading}
						label="Nombre de la sitio"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('name', e.target.value)
						}
						error={!!errors?.name}
						errorMessage={errors?.name}
						required={required.name}
						readOnly={!canEdit}
					/>
					<HelpTooltip text="Nombre identificador del edificio, torre o sede principal." />
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div className="flex items-start gap-2">
						<Input
							id="site-latitude"
							value={formData.latitude ?? ''}
							name="latitude"
							inputMode="decimal"
							placeholder="Ej. 10.491016"
							isLoading={isLoading}
							label="Latitud (opcional)"
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('latitude', e.target.value)
							}
							error={!!errors?.latitude}
							errorMessage={errors?.latitude}
							required={required.latitude}
							readOnly={!canEdit}
						/>
						<HelpTooltip text="Coordenada decimal entre -90 y 90 para abrir el pin exacto en Google Maps." />
					</div>
					<div className="flex items-start gap-2">
						<Input
							id="site-longitude"
							value={formData.longitude ?? ''}
							name="longitude"
							inputMode="decimal"
							placeholder="Ej. -66.854120"
							isLoading={isLoading}
							label="Longitud (opcional)"
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('longitude', e.target.value)
							}
							error={!!errors?.longitude}
							errorMessage={errors?.longitude}
							required={required.longitude}
							readOnly={!canEdit}
						/>
						<HelpTooltip text="Coordenada decimal entre -180 y 180 para abrir el pin exacto en Google Maps." />
					</div>
				</div>

				{coordsPreview?.mode === 'coordinates' && (
					<a
						href={coordsPreview.url}
						target="_blank"
						rel="noopener noreferrer"
						className="text-azul dark:text-azul-300 inline-flex w-fit items-center gap-1.5 text-xs font-medium hover:underline"
					>
						<MapPin className="h-3.5 w-3.5" aria-hidden="true" />
						<span>Probar coordenadas en Google Maps</span>
						<ExternalLink className="h-3 w-3" aria-hidden="true" />
					</a>
				)}
			</>
		)
	}
)

SiteInputs.displayName = 'SiteInputs'
