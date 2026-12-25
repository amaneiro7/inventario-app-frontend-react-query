import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import { EmployeeCombobox } from '@/entities/employee/employee/infra/ui/EmployeeComboBox'
import { Alert, AlertDescription } from '@/shared/ui/Alert'
import { useCapacityAnalysisTab } from '../model/useCapacityAnalysisTab'
import { CapacityHardwareSection } from './CapacityHardwareSection'
import { CapacityRequestSection } from './CapacityRequestSection'
import { SupportFormatActions } from './SupportFormatActions'

export function CapacityAnalysisTab() {
	const {
		formData,
		setFormData,
		selectedEmployeeId,
		selectedDeviceId,
		isLoadingLookup,
		fetchError,
		handleSelectEmployee,
		handleSelectDevice,
		handleReset,
		handlePrint
	} = useCapacityAnalysisTab()

	return (
		<div className="border-border bg-card text-card-foreground space-y-5 rounded-xl border p-5 shadow-xs">
			<section className="border-border bg-surface-subtle rounded-lg border p-4">
				<div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[1fr_1fr_auto]">
					<EmployeeCombobox
						name="capacityEmployeeId"
						label="Autocompletar desde usuario"
						value={selectedEmployeeId}
						isLoading={isLoadingLookup}
						handleChange={handleSelectEmployee}
					/>
					<DeviceCombobox
						name="capacityDeviceId"
						value={selectedDeviceId}
						handleChange={handleSelectDevice}
					/>
					<SupportFormatActions
						onReset={handleReset}
						onPrint={handlePrint}
						className="mb-5.5"
					/>
				</div>
				{fetchError && (
					<Alert variant="destructive" className="mt-2 py-2">
						<AlertDescription className="text-xs">{fetchError}</AlertDescription>
					</Alert>
				)}
			</section>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<CapacityRequestSection formData={formData} onChange={setFormData} />
				<CapacityHardwareSection formData={formData} onChange={setFormData} />
			</div>
		</div>
	)
}
