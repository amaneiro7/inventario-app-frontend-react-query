import { lazy, memo } from 'react'
import {
	type Action,
	type DefaultDevice,
	type DevicesErrors
} from '@/entities/devices/devices/infra/reducers/devicesFormReducer'
import { HardDriveHealth } from '@/entities/devices/devices/domain/value-object/HardDriveHealth'
import { Input } from '@/shared/ui/Input/Input'
import { HardDriveCapacityCombobox } from '@/entities/devices/features/hardDrive/hardDriveCapacity/infra/ui/HardDriveCapacityComboBox'
import { HardDriveTypeCombobox } from '@/entities/devices/features/hardDrive/hardDriveType/infra/ui/HardDriveTypeComboBox'

const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface AddHardDriveFeaturesProps {
	hardDriveCapacityId: DefaultDevice['hardDriveCapacityId']
	hardDriveTypeId: DefaultDevice['hardDriveTypeId']
	health: DefaultDevice['health']
	errorsHealth: DevicesErrors['health']
	isLoading: boolean
	canEdit: boolean
	handleChange: (name: Action['type'], value: string | number | boolean) => void
}

export const AddHardDriveFeatures = memo(
	({
		errorsHealth,
		hardDriveCapacityId,
		hardDriveTypeId,
		health,
		isLoading,
		canEdit,
		handleChange
	}: AddHardDriveFeaturesProps) => {
		return (
			<div className="grid gap-4 md:grid-cols-3">
				<div className="flex items-start gap-2">
					<Input
						id="hdd-health"
						value={health}
						name="health"
						isLoading={isLoading}
						type="number"
						label="Health"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('health', e.target.value)
						}
						error={!!errorsHealth}
						errorMessage={errorsHealth}
						required
						readOnly={!canEdit}
						min={HardDriveHealth.MIN}
						max={HardDriveHealth.MAX}
					/>
					<HelpTooltip text="Porcentaje de vida útil o estado de salud estimado del disco duro (0% a 100%)." />
				</div>

				<div className="flex items-start gap-2">
					<HardDriveCapacityCombobox
						value={hardDriveCapacityId ?? ''}
						handleChange={(_name, value) => handleChange('hardDriveCapacityId', value)}
						name="hardDriveCapacityId"
						isLoading={isLoading}
						required
						readonly={!canEdit}
					/>
					<HelpTooltip text="Capacidad total de almacenamiento del disco duro." />
				</div>

				<div className="flex items-start gap-2">
					<HardDriveTypeCombobox
						value={hardDriveTypeId ?? ''}
						handleChange={(_name, value) => handleChange('hardDriveTypeId', value)}
						name="hardDriveTypeId"
						isLoading={isLoading}
						required
						readonly={!canEdit}
					/>
					<HelpTooltip text="Tecnología o formato del disco duro (HDD, SSD, M.2 NVMe, etc.)." />
				</div>
			</div>
		)
	}
)

AddHardDriveFeatures.displayName = 'AddHardDriveFeatures'
