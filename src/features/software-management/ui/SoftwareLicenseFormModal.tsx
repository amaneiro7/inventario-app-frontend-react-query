import { useRef, useState } from 'react'
import {
	buildLicensePayload,
	SOFTWARE_LICENSE_STATUS_LABELS,
	SOFTWARE_LICENSE_STATUSES,
	type SoftwareLicenseDto,
	type SoftwareLicenseFormValues,
	type SoftwareLicenseStatus,
	validateLicenseForm
} from '@/entities/software/domain/software.types'
import { useSaveLicenseMutation } from '@/entities/software/infra/useSoftwareQueries'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import { SoftwareModalFrame } from './SoftwareModalFrame'
import { SoftwareSelectField, type SoftwareSelectOption } from './SoftwareSelectField'

interface SoftwareLicenseFormModalProps {
	open: boolean
	editingItem: SoftwareLicenseDto | null
	softwareOptions: SoftwareSelectOption[]
	onClose: () => void
}

const INITIAL_LICENSE_FORM: SoftwareLicenseFormValues = {
	softwareId: '',
	licenseKey: '',
	contractCode: '',
	totalSeats: '',
	purchaseDate: '',
	expirationDate: '',
	status: 'ACTIVE',
	notes: ''
}

const LICENSE_STATUS_OPTIONS = SOFTWARE_LICENSE_STATUSES.map(value => ({
	value,
	label: SOFTWARE_LICENSE_STATUS_LABELS[value]
}))

function toFormValues(item: SoftwareLicenseDto): SoftwareLicenseFormValues {
	return {
		id: item.id,
		softwareId: item.softwareId,
		licenseKey: item.licenseKey ?? '',
		contractCode: item.contractCode ?? '',
		totalSeats:
			item.totalSeats !== null && item.totalSeats !== undefined ? String(item.totalSeats) : '',
		purchaseDate: item.purchaseDate ? item.purchaseDate.slice(0, 10) : '',
		expirationDate: item.expirationDate ? item.expirationDate.slice(0, 10) : '',
		status: item.status,
		notes: item.notes ?? ''
	}
}

export function SoftwareLicenseFormModal({
	open,
	editingItem,
	softwareOptions,
	onClose
}: SoftwareLicenseFormModalProps) {
	const formDialogRef = useRef<ModalRef>(null)
	const [formValues, setFormValues] = useState<SoftwareLicenseFormValues>(() =>
		editingItem
			? toFormValues(editingItem)
			: { ...INITIAL_LICENSE_FORM, softwareId: softwareOptions[0]?.value ?? '' }
	)
	const [formError, setFormError] = useState<string | null>(null)
	const saveMutation = useSaveLicenseMutation()

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const validationError = validateLicenseForm(formValues)
		if (validationError) {
			setFormError(validationError)
			return
		}
		setFormError(null)
		try {
			await saveMutation.mutateAsync({
				id: formValues.id,
				payload: buildLicensePayload(formValues)
			})
			onClose()
		} catch (error) {
			setFormError(error instanceof Error ? error.message : 'No se pudo guardar la licencia.')
		}
	}

	return (
		<SoftwareModalFrame
			dialogRef={formDialogRef}
			open={open}
			onOpenChange={nextOpen => {
				if (!nextOpen) onClose()
			}}
			title={formValues.id ? 'Editar Licencia' : 'Registrar Nueva Licencia'}
			subtitle="Asocia un contrato o clave al catálogo de software."
			formError={formError}
			isSubmitting={saveMutation.isPending}
			submitText={formValues.id ? 'Guardar cambios' : 'Crear licencia'}
			onSubmit={handleSubmit}
			onClose={onClose}
		>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<SoftwareSelectField
					inModal
					label="Software *"
					value={formValues.softwareId}
					options={softwareOptions}
					placeholder="Selecciona un software..."
					onValueChange={val => setFormValues(prev => ({ ...prev, softwareId: val }))}
				/>
				<SoftwareSelectField
					inModal
					label="Estado"
					value={formValues.status}
					options={LICENSE_STATUS_OPTIONS}
					onValueChange={val =>
						setFormValues(prev => ({
							...prev,
							status: val as SoftwareLicenseStatus
						}))
					}
				/>
				<CompactInput
					label="Código de contrato"
					value={formValues.contractCode}
					onChange={val => setFormValues(prev => ({ ...prev, contractCode: val }))}
					placeholder="Ej. CTR-2026-001"
				/>
				<CompactInput
					label="Clave de licencia"
					value={formValues.licenseKey}
					onChange={val => setFormValues(prev => ({ ...prev, licenseKey: val }))}
					placeholder="XXXXX-XXXXX-XXXXX"
				/>
				<CompactInput
					label="Total de puestos (vacío = ilimitado)"
					type="number"
					min={1}
					step={1}
					value={formValues.totalSeats}
					onChange={val => setFormValues(prev => ({ ...prev, totalSeats: val }))}
					placeholder="Ej. 25"
				/>
				<div className="grid grid-cols-2 gap-2">
					<CompactInput
						label="Fecha de compra"
						type="date"
						value={formValues.purchaseDate}
						onChange={val => setFormValues(prev => ({ ...prev, purchaseDate: val }))}
					/>
					<CompactInput
						label="Fecha de vencimiento"
						type="date"
						value={formValues.expirationDate}
						onChange={val => setFormValues(prev => ({ ...prev, expirationDate: val }))}
					/>
				</div>
			</div>

			<CompactTextarea
				label="Notas (opcional)"
				value={formValues.notes}
				onChange={val => setFormValues(prev => ({ ...prev, notes: val }))}
				placeholder="Observaciones de renovación, proveedor o centro de costo..."
			/>
		</SoftwareModalFrame>
	)
}
