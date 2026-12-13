/* eslint_disable @typescript-eslint/no-explicit-any */
import { lazy, memo } from 'react'
import { Input } from '@/shared/ui/Input/Input'

const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)
// Types
import {
	type Action,
	type DefaultModel,
	type ModelDisabled,
	type ModelErrors,
	type ModelRequired
} from '@/entities/model/models/infra/reducers/modelFormReducer'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'

interface AddModelPrinterFeaturesProps {
	formData: DefaultModel
	errors: ModelErrors
	required: ModelRequired
	disabled: ModelDisabled
	mode?: FormMode
	handleChange: (name: Action['type'], value: any) => void
	isLoading: boolean
	canEdit: boolean
}

/**
 * `AddModelPrinterFeatures` is a memoized functional component that renders input fields
 * specific to printer models. It includes a field for the cartridge model.
 */
export const AddModelPrinterFeatures = memo(
	({
		handleChange,
		errors,
		formData,
		disabled,
		isLoading,
		canEdit,
		required
	}: AddModelPrinterFeaturesProps) => {
		return (
			<>
				<div className="flex items-start gap-2">
					<Input
						id="cartridgeModel"
						value={formData.cartridgeModel}
						name="cartridgeModel"
						isLoading={isLoading}
						readOnly={!canEdit}
						label="Número de modelo del cartucho"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('cartridgeModel', e.target.value)
						}
						error={!!errors?.cartridgeModel}
						errorMessage={errors?.cartridgeModel}
						required={required.cartridgeModel}
						disabled={disabled.cartridgeModel}
					/>
					<HelpTooltip text="Código del tóner o cartucho de tinta consumible compatible con este modelo." />
				</div>
			</>
		)
	}
)

AddModelPrinterFeatures.displayName = 'AddModelPrinterFeatures'
