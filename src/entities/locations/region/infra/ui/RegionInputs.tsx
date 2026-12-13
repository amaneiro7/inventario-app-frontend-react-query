import { lazy, memo } from 'react'
import { Input } from '@/shared/ui/Input/Input'
import {
	type Action,
	type RegionErrors,
	type DefaultRegion,
	type RegionRequired,
	type RegionDisabled
} from '@/entities/locations/region/infra/reducers/regionFormReducer'

const AdministrativeRegionCombobox = lazy(() =>
	import('@/entities/locations/administrativeRegion/infra/ui/AdministrativeRegionComboBox').then(
		m => ({ default: m.AdministrativeRegionCombobox })
	)
)
const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface RegionInputsProps {
	formData: DefaultRegion
	errors: RegionErrors
	required: RegionRequired
	disabled: RegionDisabled
	isLoading: boolean
	canEdit: boolean
	handleChange: (name: Action['type'], value: string | number) => void
}

export const RegionInputs = memo(
	({
		errors,
		required,
		disabled,
		formData,
		canEdit,
		isLoading,
		handleChange
	}: RegionInputsProps) => {
		return (
			<>
				<div className="flex items-start gap-2">
					<AdministrativeRegionCombobox
						value={formData.administrativeRegionId}
						handleChange={(_name, value) => handleChange('administrativeRegionId', value)}
						name="administrativeRegionId"
						isLoading={isLoading}
						readonly={!canEdit}
						required={required.administrativeRegionId}
						disabled={disabled.administrativeRegionId}
					/>
					<HelpTooltip text="Región administrativa superior a la que pertenece esta región geográfica." />
				</div>
				<Input
					id="region-name"
					value={formData.name}
					name="name"
					isLoading={isLoading}
					label="Nombre de la region"
					error={!!errors?.name}
					readOnly={!canEdit}
					errorMessage={errors?.name}
					required={required.name}
					disabled={disabled.name}
				/>
			</>
		)
	}
)

RegionInputs.displayName = 'RegionInputs'
