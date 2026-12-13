import { lazy, memo } from 'react'
import { Input } from '@/shared/ui/Input/Input'

const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)
import type {
	Action,
	DefaultISPLink,
	ISPLinkErrors,
	ISPLinkRequired
} from '../reducers/ispLinkFormReducer'

interface ISPLinkInputsProps {
	formData: DefaultISPLink
	errors: ISPLinkErrors
	isLoading: boolean
	canEdit: boolean
	required: ISPLinkRequired
	handleChange: (name: Action['type'], value: string | number) => void
}

export const ISPLinkInputs = memo(
	({
		errors,
		required,
		formData,
		canEdit,
		handleChange,
		isLoading = false
	}: ISPLinkInputsProps) => {
		return (
			<div className="flex items-start gap-2">
				<Input
					id="isp-link-name"
					value={formData.name}
					name="name"
					isLoading={isLoading}
					label="Nombre del proveedor de servicios ISP"
					onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
						handleChange('name', e.target.value)
					}
					error={!!errors?.name}
					errorMessage={errors?.name}
					required={required.name}
					readOnly={!canEdit}
				/>
				<HelpTooltip text="Nombre del proveedor o enlace de comunicaciones ISP (ej. CANTV, Inter, Fibex)." />
			</div>
		)
	}
)

ISPLinkInputs.displayName = 'ISPLinkInputs'
