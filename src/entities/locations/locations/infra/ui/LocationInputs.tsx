import { memo } from 'react'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { Input } from '@/shared/ui/Input/Input'
import { TypeOfSiteCombobox } from '@/entities/locations/typeOfSites/infra/ui/TypeOfSiteComboBox'
import { LocationStatusCombobox } from '@/entities/locations/locationStatus/infra/ui/LocationStatusComboBox'
import { RegionCombobox } from '@/entities/locations/region/infra/ui/RegionComboBox'
import { StateCombobox } from '@/entities/locations/state/infra/ui/StateComboBox'
import { CityCombobox } from '@/entities/locations/city/infra/ui/CityComboBox'
import { SiteCombobox } from '@/entities/locations/site/infra/ui/SiteCombobox'
import { AgencyClassificationCombobox } from '@/entities/locations/locations/infra/ui/AgencyClassificationCombobox'
import { ISPLinkTransferList } from '@/entities/locations/ispLinks/infra/ui/ISPLinkTransferList'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'
import {
	type Action,
	type LocationErrors,
	type DefaultLocation,
	type LocationRequired,
	type LocationDisabled
} from '@/entities/locations/locations/infra/reducers/locationFormReducer'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'

interface LocationInputsProps {
	formData: DefaultLocation
	errors: LocationErrors
	required: LocationRequired
	disabled: LocationDisabled
	mode: FormMode
	isLoading: boolean
	canEdit: boolean
	handleChange: (name: Action['type'], value: string | number) => void
	handleSite: ({ value, siteName }: { value: string; siteName: string }) => void
}

export const LocationInputs = memo(
	({
		errors,
		mode,
		required,
		disabled,
		isLoading,
		formData,
		canEdit,
		handleChange,
		handleSite
	}: LocationInputsProps) => {
		return (
			<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
				{/* Sección 1: Clasificación Principal */}
				<div className="flex items-start gap-2">
					<TypeOfSiteCombobox
						value={formData.typeOfSiteId}
						handleChange={(_name, value) => handleChange('typeOfSiteId', value)}
						name="typeOfSiteId"
						isLoading={isLoading}
						required={required.typeOfSiteId}
						disabled={disabled.typeOfSiteId}
						readonly={mode === 'edit' || !canEdit}
					/>
					<HelpTooltip text="Tipo de sede (Agencia, Sede Administrativa o Almacén). Habilita campos específicos como código de agencia o enlaces ISP." />
				</div>
				<div className="flex items-start gap-2">
					<LocationStatusCombobox
						value={formData.locationStatusId}
						handleChange={(_name, value) => handleChange('locationStatusId', value)}
						name="locationStatusId"
						isLoading={isLoading}
						required={required.locationStatusId}
						disabled={disabled.locationStatusId}
						readonly={!canEdit}
					/>
					<HelpTooltip text="Estado operativo actual de la ubicación (Activa, Inactiva, etc.)." />
				</div>

				{/* Sección 2: Jerarquía Geográfica */}
				<RegionCombobox
					value={formData.regionId}
					handleChange={(_name, value) => handleChange('regionId', value)}
					name="regionId"
					isLoading={isLoading}
					required={required.regionId}
					disabled={disabled.regionId}
					readonly={mode === 'edit' || !canEdit}
				/>
				<StateCombobox
					value={formData.stateId}
					handleChange={(_name, value) => handleChange('stateId', value)}
					name="stateId"
					isLoading={isLoading}
					regionId={formData.regionId}
					required={required.stateId}
					disabled={disabled.stateId}
					readonly={mode === 'edit' || !canEdit}
				/>
				<CityCombobox
					value={formData.cityId}
					handleChange={(_name, value) => handleChange('cityId', value)}
					name="cityId"
					isLoading={isLoading}
					regionId={formData.regionId}
					stateId={formData.stateId}
					required={required.cityId}
					disabled={disabled.cityId}
					readonly={mode === 'edit' || !canEdit}
				/>
				<div className="flex items-start gap-2">
					<SiteCombobox
						value={formData.siteId}
						handleFormChange={handleSite}
						name="siteId"
						isLoading={isLoading}
						method="form"
						regionId={formData.regionId}
						stateId={formData.stateId}
						cityId={formData.cityId}
						required={required.siteId}
						disabled={disabled.siteId}
						readonly={mode === 'edit' || !canEdit}
					/>
					<HelpTooltip text="Edificio o sede física asociada a esta ubicación (no editable tras la creación)." />
				</div>
				{/* Sección 3: Identificación (Aquí usamos col-span para balancear) */}
				<div className="flex items-start gap-2 md:col-span-2">
					<Input
						id="location-name"
						value={formData.name}
						name="name"
						isLoading={isLoading}
						label="Nombre de la ubicación"
						readOnly={!canEdit}
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('name', e.target.value)
						}
						error={!!errors?.name}
						errorMessage={errors?.name}
						disabled={disabled.name}
						required={required.name}
					/>
					<HelpTooltip text="Nombre descriptivo de la ubicación, piso o área dentro del sitio." />
				</div>
				{/* Condicionales que se adaptan al grid */}
				{mode === 'add' && formData.typeOfSiteId === TypeOfSiteOptions.AGENCY && (
					<div className="flex items-start gap-2">
						<Input
							id="codeAgency"
							value={formData.codeAgency ?? 1}
							name="codeAgency"
							isLoading={isLoading}
							label="Código de agencia"
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('codeAgency', e.target.value)
							}
							type="number"
							readOnly={!canEdit}
							max={599}
							min={1}
							error={!!errors?.codeAgency}
							errorMessage={errors?.codeAgency}
							required={required.codeAgency}
						/>
						<HelpTooltip text="Código numérico identificador único de la agencia (rango 1 a 599)." />
					</div>
				)}
				{formData.typeOfSiteId === TypeOfSiteOptions.AGENCY && (
					<div className="flex items-start gap-2">
						<AgencyClassificationCombobox
							value={formData.agencyClassification ?? ''}
							handleChange={(_name, value) => handleChange('agencyClassification', value)}
							name="agencyClassification"
							error={errors?.agencyClassification}
							required={required.agencyClassification}
							disabled={disabled.agencyClassification}
							readonly={!canEdit}
						/>
						<HelpTooltip text="Clasificación operativa o nivel asignado a la agencia." />
					</div>
				)}

				<div className="flex items-start gap-2 md:col-span-2">
					<Input
						id="location-subnet"
						value={formData.subnet ?? ''}
						name="subnet"
						isLoading={isLoading}
						label="Subnet"
						readOnly={!canEdit}
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('subnet', e.target.value)
						}
						error={!!errors?.subnet}
						errorMessage={errors?.subnet}
						required={required.subnet}
						disabled={disabled.subnet}
					/>
					<HelpTooltip text="Subred IP asociada (ej. 10.10.20.0/24); se usa para el monitoreo de disponibilidad y prellenar el prefijo IP de equipos." />
				</div>
				{/* Sección 4: Listas complejas al final */}
				{formData.typeOfSiteId === TypeOfSiteOptions.AGENCY && (
					<div className="md:col-span-2">
						<ISPLinkTransferList
							value={formData.isplinks}
							name="ispLinks"
							readonly={!canEdit}
							onAddISPLink={handleChange}
							onRemoveISPLink={handleChange}
							required={required.cargos}
							disabled={disabled.cargos}
							isLoading={isLoading}
						/>
					</div>
				)}
			</div>
		)
	}
)

LocationInputs.displayName = 'LocationInputs'
