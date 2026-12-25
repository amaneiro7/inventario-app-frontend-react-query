import { useMemo, useRef, useState } from 'react'
import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import { EmployeeCombobox } from '@/entities/employee/employee/infra/ui/EmployeeComboBox'
import {
	buildAssignPayload,
	resolveAvailableSeatsLabel,
	type SoftwareAssignmentFormValues,
	type SoftwareLicenseDto,
	validateAssignmentForm
} from '@/entities/software/domain/software.types'
import { useAssignSoftwareMutation } from '@/entities/software/infra/useSoftwareQueries'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import { SoftwareModalFrame } from './SoftwareModalFrame'
import { SoftwareSelectField, type SoftwareSelectOption } from './SoftwareSelectField'

interface SoftwareAssignModalProps {
	open: boolean
	softwareOptions: SoftwareSelectOption[]
	licenses: SoftwareLicenseDto[]
	onClose: () => void
}

const INITIAL_ASSIGN_FORM: SoftwareAssignmentFormValues = {
	softwareId: '',
	softwareLicenseId: '',
	deviceId: '',
	employeeId: '',
	installedVersion: '',
	notes: ''
}

export function SoftwareAssignModal({
	open,
	softwareOptions,
	licenses,
	onClose
}: SoftwareAssignModalProps) {
	const assignDialogRef = useRef<ModalRef>(null)
	const [assignForm, setAssignForm] = useState<SoftwareAssignmentFormValues>(() => ({
		...INITIAL_ASSIGN_FORM,
		softwareId: softwareOptions[0]?.value ?? ''
	}))
	const [assignError, setAssignError] = useState<string | null>(null)
	const assignMutation = useAssignSoftwareMutation()

	const filteredLicenseOptions = useMemo(
		() =>
			licenses
				.filter(lic => !assignForm.softwareId || lic.softwareId === assignForm.softwareId)
				.map(lic => ({
					value: lic.id,
					label: `${lic.contractCode || 'Sin contrato'} (${resolveAvailableSeatsLabel(lic)})`
				})),
		[licenses, assignForm.softwareId]
	)

	const handleAssignSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const validationError = validateAssignmentForm(assignForm)
		if (validationError) {
			setAssignError(validationError)
			return
		}
		setAssignError(null)
		try {
			await assignMutation.mutateAsync(buildAssignPayload(assignForm))
			onClose()
		} catch (error) {
			setAssignError(
				error instanceof Error ? error.message : 'No se pudo asignar el software.'
			)
		}
	}

	return (
		<SoftwareModalFrame
			dialogRef={assignDialogRef}
			open={open}
			onOpenChange={nextOpen => {
				if (!nextOpen) onClose()
			}}
			title="Asignar Software"
			subtitle="Vincula una aplicación (y su licencia opcional) a un equipo o empleado."
			formError={assignError}
			isSubmitting={assignMutation.isPending}
			submitText="Confirmar asignación"
			onSubmit={handleAssignSubmit}
			onClose={onClose}
		>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<SoftwareSelectField
					inModal
					label="Software *"
					value={assignForm.softwareId}
					options={softwareOptions}
					placeholder="Selecciona un software..."
					onValueChange={val =>
						setAssignForm(prev => ({
							...prev,
							softwareId: val,
							softwareLicenseId: ''
						}))
					}
				/>
				<SoftwareSelectField
					inModal
					label="Licencia activa (opcional)"
					value={assignForm.softwareLicenseId}
					options={filteredLicenseOptions}
					allLabel="Sin licencia específica"
					onValueChange={val =>
						setAssignForm(prev => ({ ...prev, softwareLicenseId: val }))
					}
				/>
			</div>

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<DeviceCombobox
					name="deviceId"
					value={assignForm.deviceId}
					handleChange={(_name, value) =>
						setAssignForm(prev => ({ ...prev, deviceId: String(value ?? '') }))
					}
				/>
				<EmployeeCombobox
					name="employeeId"
					label="Empleado (opcional)"
					value={assignForm.employeeId}
					handleChange={(_name, value) =>
						setAssignForm(prev => ({
							...prev,
							employeeId: String(value ?? '')
						}))
					}
				/>
			</div>

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<CompactInput
					label="Versión instalada (opcional)"
					value={assignForm.installedVersion}
					onChange={val => setAssignForm(prev => ({ ...prev, installedVersion: val }))}
					placeholder="Ej. 24.8.2"
				/>
			</div>

			<CompactTextarea
				label="Notas (opcional)"
				value={assignForm.notes}
				onChange={val => setAssignForm(prev => ({ ...prev, notes: val }))}
				placeholder="Ticket relacionado, detalles de instalación o autorización..."
			/>
		</SoftwareModalFrame>
	)
}
