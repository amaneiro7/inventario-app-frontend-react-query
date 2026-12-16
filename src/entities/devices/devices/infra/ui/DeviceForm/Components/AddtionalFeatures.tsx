import { lazy, Suspense, useMemo } from 'react'
import Typography from '@/shared/ui/Typography'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { DeviceParentDevice } from '@/entities/devices/devices/domain/value-object/DeviceParentDevice'
import { AddPrinterFeaturesSkeleton } from '../AddPrinterFeaturesSkeleton'
import { AddHardDriveFeaturesSkeleton } from '../AddHardDriveFeaturesSkeleton'
import { AddComputerFeaturesSkeleton } from '../AddComputerFeaturesSkeleton'
import type { DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import type { ParentDeviceValidationContext } from '@/entities/devices/devices/domain/value-object/DeviceParentDevice'
import type {
	Action,
	DefaultDevice,
	DeviceRequired,
	DevicesDisabled,
	DevicesErrors
} from '@/entities/devices/devices/infra/reducers/devicesFormReducer'

const AddComputerFeatures = lazy(() =>
	import('./AddComputerFeatures').then(m => ({ default: m.AddComputerFeatures }))
)
const AddPrinterFeatures = lazy(() =>
	import('./AddPrinterFeatures').then(m => ({ default: m.AddPrinterFeatures }))
)
const AddHardDriveFeatures = lazy(() =>
	import('./AddHardDriveFeatures').then(m => ({ default: m.AddHardDriveFeatures }))
)
const DeviceParentSection = lazy(() =>
	import('./DeviceParentSection').then(m => ({ default: m.DeviceParentSection }))
)
const DevicePeripheralsSection = lazy(() =>
	import('./DevicePeripheralsSection').then(m => ({ default: m.DevicePeripheralsSection }))
)

interface AddtionalFeaturesProps {
	formData: DefaultDevice
	deviceData?: DeviceDto
	errors: DevicesErrors
	required: DeviceRequired
	disabled: DevicesDisabled
	isLoading: boolean
	canEdit: boolean
	// eslint_disable-next-line @typescript-eslint/no-explicit-any
	handleChange: (name: Action['type'], value: any) => Promise<void>
	handleMemory: (value: string, index: number) => Promise<void>
	handleParentDevice: (params: {
		value: string
		parentDevice?: (ParentDeviceValidationContext & { typeOfSiteId?: string }) | null
	}) => Promise<void>
}

export function AddtionalFeatures({
	formData,
	deviceData,
	disabled,
	errors,
	canEdit,
	required,
	isLoading,
	handleChange,
	handleMemory,
	handleParentDevice
}: AddtionalFeaturesProps) {
	const additionalFeatures = useMemo(() => {
		switch (formData.categoryId) {
			case CategoryOptions.ALLINONE:
			case CategoryOptions.COMPUTER:
			case CategoryOptions.LAPTOP:
			case CategoryOptions.SERVER:
				return (
					<Suspense fallback={<AddComputerFeaturesSkeleton />}>
						<AddComputerFeatures
							computerName={formData.computerName}
							processorId={formData.processorId}
							modelId={formData.modelId}
							isLoading={isLoading}
							canEdit={canEdit}
							memoryRam={formData.memoryRam}
							memoryRamCapacity={formData.memoryRamCapacity}
							memoryRamType={formData.memoryRamType}
							hardDriveCapacityId={formData.hardDriveCapacityId}
							hardDriveTypeId={formData.hardDriveTypeId}
							operatingSystemArqId={formData.operatingSystemArqId}
							operatingSystemId={formData.operatingSystemId}
							operatingSystemFamilyId={formData.operatingSystemFamilyId}
							ipAddress={formData.ipAddress}
							macAddress={formData.macAddress}
							errorsComputerName={errors.computerName}
							errorsProcessorId={errors.processorId}
							errorsMemoryRam={errors.memoryRam}
							errorsMemoryRamCapacity={errors.memoryRamCapacity}
							errorsHardDriveCapacityId={errors.hardDriveCapacityId}
							errorsHardDriveTypeId={errors.hardDriveTypeId}
							errorsOperatingSystemArqId={errors.operatingSystemArqId}
							errorsOperatingSystemId={errors.operatingSystemId}
							errorsOperatingSystemFamilyId={errors.operatingSystemFamilyId}
							errorsIpAddress={errors.ipAddress}
							errorsMacAddress={errors.macAddress}
							disabledComputerName={disabled.computerName}
							disabledProcessorId={disabled.processorId}
							disabledMemoryRam={disabled.memoryRam}
							disabledMemoryRamCapacity={disabled.memoryRamCapacity}
							disabledHardDriveCapacityId={disabled.hardDriveCapacityId}
							disabledHardDriveTypeId={disabled.hardDriveTypeId}
							disabledOperatingSystemArqId={disabled.operatingSystemArqId}
							disabledOperatingSystemId={disabled.operatingSystemId}
							disabledOperatingSystemFamilyId={disabled.operatingSystemFamilyId}
							disabledIpAddress={disabled.ipAddress}
							disabledMacAddress={disabled.macAddress}
							requiredComputerName={required.computerName}
							requiredProcessorId={required.processorId}
							requiredMemoryRam={required.memoryRam}
							requiredMemoryRamCapacity={required.memoryRamCapacity}
							requiredHardDriveCapacityId={required.hardDriveCapacityId}
							requiredHardDriveTypeId={required.hardDriveTypeId}
							requiredOperatingSystemArqId={required.operatingSystemArqId}
							requiredOperatingSystemId={required.operatingSystemId}
							requiredOperatingSystemFamilyId={required.operatingSystemFamilyId}
							requiredIpAddress={required.ipAddress}
							requiredMacAddress={required.macAddress}
							handleMemory={handleMemory}
							handleChange={handleChange}
						/>
						<DevicePeripheralsSection
							currentDeviceId={formData.id}
							peripheralIds={formData.peripheralIds ?? []}
							disabled={disabled.peripheralIds}
							canEdit={canEdit}
							isLoading={isLoading}
							initialPeripherals={deviceData?.peripherals}
							onChangePeripherals={ids => void handleChange('peripheralIds', ids)}
						/>
					</Suspense>
				)
			case CategoryOptions.MFP:
			case CategoryOptions.INKPRINTER:
			case CategoryOptions.LASERPRINTER:
				return (
					<Suspense fallback={<AddPrinterFeaturesSkeleton />}>
						<AddPrinterFeatures
							ipAddress={formData.ipAddress}
							canEdit={canEdit}
							handleChange={handleChange}
							error={errors.ipAddress}
							isLoading={isLoading}
						/>
						<DeviceParentSection
							currentDeviceId={formData.id}
							value={formData.parentDeviceId ?? ''}
							error={errors.parentDeviceId}
							disabled={disabled.parentDeviceId}
							canEdit={canEdit}
							isLoading={isLoading}
							initialParentDevice={deviceData?.parentDevice}
							onSelectParent={handleParentDevice}
						/>
					</Suspense>
				)
			case CategoryOptions.HARDDRIVE:
				return (
					<Suspense fallback={<AddHardDriveFeaturesSkeleton />}>
						<AddHardDriveFeatures
							hardDriveCapacityId={formData.hardDriveCapacityId}
							hardDriveTypeId={formData.hardDriveTypeId}
							health={formData.health}
							errorsHealth={errors.health}
							handleChange={handleChange}
							isLoading={isLoading}
							canEdit={canEdit}
						/>
					</Suspense>
				)
			default:
				if (!DeviceParentDevice.isPeripheralCategory(formData.categoryId)) {
					return null
				}

				return (
					<Suspense fallback={<div className="h-20 animate-pulse rounded-md bg-slate-100" />}>
						<DeviceParentSection
							currentDeviceId={formData.id}
							value={formData.parentDeviceId ?? ''}
							error={errors.parentDeviceId}
							disabled={disabled.parentDeviceId}
							canEdit={canEdit}
							isLoading={isLoading}
							initialParentDevice={deviceData?.parentDevice}
							onSelectParent={handleParentDevice}
						/>
					</Suspense>
				)
		}
	}, [
		formData,
		deviceData,
		errors,
		disabled,
		isLoading,
		required,
		canEdit,
		handleChange,
		handleMemory,
		handleParentDevice
	])
	return (
		<>
			{additionalFeatures !== null && (
				<div className="flex flex-col gap-4 rounded-lg border border-gray-400 p-8 pt-4">
					<Typography color="azul" variant="h4">
						Información Adicional
					</Typography>
					{additionalFeatures}
				</div>
			)}
		</>
	)
}
