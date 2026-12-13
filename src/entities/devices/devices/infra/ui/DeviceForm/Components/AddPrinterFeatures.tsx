import { lazy, memo } from 'react'
import { Input } from '@/shared/ui/Input/Input'
import {
	type Action,
	type DefaultDevice,
	type DevicesErrors
} from '@/entities/devices/devices/infra/reducers/devicesFormReducer'

const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface AddPrinterFeaturesProps {
	error: DevicesErrors['ipAddress']
	ipAddress: DefaultDevice['ipAddress']
	isLoading: boolean
	canEdit: boolean
	handleChange: (name: Action['type'], value: string | number | boolean) => void
}

export const AddPrinterFeatures = memo(
	({ ipAddress, error, isLoading, canEdit, handleChange }: AddPrinterFeaturesProps) => {
		return (
			<div className="flex items-start gap-2">
				<Input
					id="mfp-ipaddress"
					value={ipAddress ?? ''}
					name="ipAddress"
					isLoading={isLoading}
					label="Dirección IP"
					readOnly={!canEdit}
					type="text"
					onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
						handleChange('ipAddress', e.target.value)
					}
					error={!!error}
					errorMessage={error}
				/>
				<HelpTooltip text="Dirección IP fija asignada a la impresora en la red." />
			</div>
		)
	}
)

AddPrinterFeatures.displayName = 'AddPrinterFeatures'
