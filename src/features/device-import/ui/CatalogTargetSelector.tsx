import { lazy, memo, Suspense } from 'react'
import type { ImportAliasEntityType } from '@/entities/deviceImport/domain/deviceImport.types'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'

const LocationCombobox = lazy(() =>
	import('@/entities/locations/locations/infra/ui/LocationComboBox').then(m => ({
		default: m.LocationCombobox
	}))
)
const BrandCombobox = lazy(() =>
	import('@/entities/brand/infra/ui/BrandComboBox').then(m => ({
		default: m.BrandCombobox
	}))
)
const ModelCombobox = lazy(() =>
	import('@/entities/model/models/infra/ui/ModelComboBox').then(m => ({
		default: m.ModelCombobox
	}))
)
const ProcessorCombobox = lazy(() =>
	import('@/entities/devices/features/processor/infra/ui/ProcessorComboBox').then(m => ({
		default: m.ProcessorCombobox
	}))
)
const OperatingSystemCombobox = lazy(() =>
	import('@/entities/devices/features/operatingSystem/operatingSystem/infra/ui/OperatingSystemComboBox').then(
		m => ({ default: m.OperatingSystemCombobox })
	)
)
const OperatingSystemArqCombobox = lazy(() =>
	import('@/entities/devices/features/operatingSystem/operatingSystemArq/infra/ui/OperatingSystemArqComboBox').then(
		m => ({ default: m.OperatingSystemArqCombobox })
	)
)
const HardDriveCapacityCombobox = lazy(() =>
	import('@/entities/devices/features/hardDrive/hardDriveCapacity/infra/ui/HardDriveCapacityComboBox').then(
		m => ({ default: m.HardDriveCapacityCombobox })
	)
)
const EmployeeCombobox = lazy(() =>
	import('@/entities/employee/employee/infra/ui/EmployeeComboBox').then(m => ({
		default: m.EmployeeCombobox
	}))
)

interface CatalogTargetSelectorProps {
	entityType: ImportAliasEntityType
	value: string
	onChange: (targetId: string) => void
	disabled?: boolean
	name?: string
}

export const CatalogTargetSelector = memo(
	({
		entityType,
		value,
		onChange,
		disabled = false,
		name = 'targetId'
	}: CatalogTargetSelectorProps) => {
		const handleChange = (_name: string, nextValue: string | number) => {
			onChange(String(nextValue ?? ''))
		}

		return (
			<Suspense fallback={<InputFallback />}>
				{entityType === 'LOCATION' && (
					<LocationCombobox
						method="search"
						name={name}
						value={value}
						disabled={disabled}
						handleChange={handleChange}
					/>
				)}
				{entityType === 'BRAND' && (
					<BrandCombobox
						name={name}
						value={value}
						disabled={disabled}
						handleChange={handleChange}
					/>
				)}
				{entityType === 'MODEL' && (
					<ModelCombobox
						method="search"
						name={name}
						value={value}
						disabled={disabled}
						handleChange={handleChange}
					/>
				)}
				{entityType === 'PROCESSOR' && (
					<ProcessorCombobox
						name={name}
						value={value}
						disabled={disabled}
						handleChange={handleChange}
					/>
				)}
				{entityType === 'OPERATING_SYSTEM' && (
					<OperatingSystemCombobox
						name={name}
						value={value}
						disabled={disabled}
						handleChange={handleChange}
					/>
				)}
				{entityType === 'OPERATING_SYSTEM_ARQ' && (
					<OperatingSystemArqCombobox
						name={name}
						value={value}
						disabled={disabled}
						handleChange={handleChange}
					/>
				)}
				{entityType === 'HARD_DRIVE_CAPACITY' && (
					<HardDriveCapacityCombobox
						name={name}
						value={value}
						disabled={disabled}
						handleChange={handleChange}
					/>
				)}
				{entityType === 'EMPLOYEE' && (
					<EmployeeCombobox
						name={name}
						value={value}
						label="Empleado"
						disabled={disabled}
						handleChange={handleChange}
					/>
				)}
			</Suspense>
		)
	}
)

CatalogTargetSelector.displayName = 'CatalogTargetSelector'
