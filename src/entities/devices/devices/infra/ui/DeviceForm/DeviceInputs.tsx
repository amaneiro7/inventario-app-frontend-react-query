/* eslint_disable @typescript-eslint/no-explicit-any */
import { lazy } from 'react'
import Typography from '@/shared/ui/Typography'
import {
	type Action,
	type DefaultDevice,
	type DeviceRequired,
	type DevicesDisabled,
	type DevicesErrors
} from '@/entities/devices/devices/infra/reducers/devicesFormReducer'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type ParentDeviceValidationContext } from '@/entities/devices/devices/domain/value-object/DeviceParentDevice'

const AddtionalFeatures = lazy(async () =>
	import('./Components/AddtionalFeatures').then(m => ({ default: m.AddtionalFeatures }))
)
const ClasifyMainDeviceInputs = lazy(() =>
	import('./Components/ClasifyMainDeviceInputs').then(m => ({
		default: m.ClasifyMainDeviceInputs
	}))
)
const InfoMainDeviceInputs = lazy(() =>
	import('./Components/InfoMainDeviceInputs').then(m => ({ default: m.InfoMainDeviceInputs }))
)
const DevicePeripheralsImpactBanner = lazy(() =>
	import('./Components/DevicePeripheralsImpactBanner').then(m => ({
		default: m.DevicePeripheralsImpactBanner
	}))
)

interface DeviceInputsProps {
	formData: DefaultDevice
	initialData?: DefaultDevice
	deviceData?: DeviceDto
	errors: DevicesErrors
	required: DeviceRequired
	disabled: DevicesDisabled
	mode: FormMode
	isLoading: boolean
	canEdit: boolean
	canEditImmutableFields?: boolean
	handleChange: (name: Action['type'], value: any) => Promise<void>
	handleParentDevice: (params: {
		value: string
		parentDevice?: (ParentDeviceValidationContext & { typeOfSiteId?: string }) | null
	}) => Promise<void>
	handleLocation: ({
		value,
		typeOfSiteId,
		ipAddress
	}: {
		value: string
		typeOfSiteId?: string
		ipAddress?: string | null
	}) => Promise<void>
	handleMemory: (value: string, index: number) => Promise<void>
	handleModel: ({
		value,
		memoryRamSlotQuantity,
		memoryRamType,
		generic
	}: {
		value: string
		memoryRamSlotQuantity?: number
		memoryRamType?: string
		generic?: boolean
	}) => Promise<void>
}

export function DeviceInputs({
	formData,
	initialData,
	deviceData,
	errors,
	disabled,
	required,
	mode,
	canEdit,
	canEditImmutableFields = false,
	isLoading,
	handleChange,
	handleLocation,
	handleMemory,
	handleModel,
	handleParentDevice
}: DeviceInputsProps) {
	return (
		<div className="flex flex-col gap-4">
			<DevicePeripheralsImpactBanner
				mode={mode}
				formData={formData}
				initialData={initialData}
				deviceData={deviceData}
			/>
			{/* Informacion Principal */}
			<div className="grid grid-cols-2 gap-5">
				<div className="flex flex-col gap-4 rounded-lg border border-gray-400 p-8 pt-4">
					<Typography color="azul" variant="h4">
						Información del dispositivo
					</Typography>

					<InfoMainDeviceInputs
						handleChange={handleChange}
						handleLocation={handleLocation}
						mode={mode}
						canEdit={canEdit}
						canEditImmutableFields={canEditImmutableFields}
						isLoading={isLoading}
						statusId={formData.statusId}
						locationId={formData.locationId}
						stockNumber={formData.stockNumber}
						typeOfSiteId={formData.typeOfSiteId}
						serial={formData.serial}
						activo={formData.activo}
						employeeId={formData.employeeId}
						observation={formData.observation}
						errorSerial={errors.serial}
						errorLocationId={errors.locationId}
						errorStockNumber={errors.stockNumber}
						errorActivo={errors.activo}
						errorEmployeeId={errors.employeeId}
						errorObservation={errors.observation}
						disabledSerial={disabled.serial}
						disabledActivo={disabled.activo}
						disabledEmployeeId={disabled.employeeId}
						disabledLocationId={disabled.locationId}
						disabledStockNumber={disabled.stockNumber}
						disabledObservation={disabled.observation}
						hasParentDevice={Boolean(formData.parentDeviceId)}
						requiredSerial={required.serial}
						requiredActivo={required.activo}
						requiredEmployeeId={required.employeeId}
						requiredObservation={required.observation}
						requiredLocationId={required.locationId}
						requiredStockNumber={required.stockNumber}
					/>
				</div>
				{/* Clasificacion Principal */}
				<div className="flex flex-col gap-4 rounded-lg border border-gray-400 p-8 pt-4">
					<Typography color="azul" variant="h4">
						Clasificación del dispositivo
					</Typography>

					<ClasifyMainDeviceInputs
						handleChange={handleChange}
						handleModel={handleModel}
						mode={mode}
						canEdit={canEdit}
						canEditImmutableFields={canEditImmutableFields}
						isLoading={isLoading}
						statusId={formData.statusId}
						mainCategoryId={formData.mainCategoryId}
						categoryId={formData.categoryId}
						brandId={formData.brandId}
						modelId={formData.modelId}
						errorStatusId={errors.statusId}
						errorMainCategoryId={errors.mainCategoryId}
						errorCategoryId={errors.categoryId}
						errorBrandId={errors.brandId}
						errorModelId={errors.modelId}
						disabledStatusId={disabled.statusId}
						disabledMainCategoryId={disabled.mainCategoryId}
						disabledCategoryId={disabled.categoryId}
						disabledBrandId={disabled.brandId}
						disabledModelId={disabled.modelId}
						requiredStatusId={required.statusId}
						requiredMainCategoryId={required.mainCategoryId}
						requiredCategoryId={required.categoryId}
						requiredBrandId={required.brandId}
						requiredModelId={required.modelId}
					/>
				</div>
			</div>
			{/* Informacion Adicional */}

			<AddtionalFeatures
				formData={formData}
				deviceData={deviceData}
				errors={errors}
				canEdit={canEdit}
				required={required}
				disabled={disabled}
				handleChange={handleChange}
				handleMemory={handleMemory}
				handleParentDevice={handleParentDevice}
				isLoading={isLoading}
			/>
		</div>
	)
}
