import { useRef, useState } from 'react'
import {
	buildSoftwarePayload,
	SOFTWARE_APPROVAL_LABELS,
	SOFTWARE_APPROVAL_STATUSES,
	SOFTWARE_LICENSE_MODEL_LABELS,
	SOFTWARE_LICENSE_MODELS,
	SOFTWARE_TYPE_LABELS,
	SOFTWARE_TYPES,
	type SoftwareApprovalStatus,
	type SoftwareDto,
	type SoftwareFormValues,
	type SoftwareLicenseModel,
	type SoftwareType,
	validateSoftwareForm
} from '@/entities/software/domain/software.types'
import { useSaveSoftwareMutation } from '@/entities/software/infra/useSoftwareQueries'
import { Checkbox } from '@/shared/ui/Checkbox'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import { SoftwareModalFrame } from './SoftwareModalFrame'
import { SoftwareSelectField } from './SoftwareSelectField'

interface SoftwareCatalogFormModalProps {
	open: boolean
	editingItem: SoftwareDto | null
	osFamilies: { id: string; name: string }[]
	onClose: () => void
}

const INITIAL_SOFTWARE_FORM: SoftwareFormValues = {
	name: '',
	publisher: '',
	softwareType: 'UTILITY',
	licenseModel: 'FREEWARE',
	approvalStatus: 'APPROVED',
	officialUrl: '',
	description: '',
	isActive: true,
	compatibleOsFamilies: []
}

const TYPE_OPTIONS = SOFTWARE_TYPES.map(value => ({
	value,
	label: SOFTWARE_TYPE_LABELS[value]
}))

const LICENSE_MODEL_OPTIONS = SOFTWARE_LICENSE_MODELS.map(value => ({
	value,
	label: SOFTWARE_LICENSE_MODEL_LABELS[value]
}))

const APPROVAL_OPTIONS = SOFTWARE_APPROVAL_STATUSES.map(value => ({
	value,
	label: SOFTWARE_APPROVAL_LABELS[value]
}))

type CompatibleOsFamilyEntry = string | { id: string; name?: string }

function resolveOsFamilyId(entry: CompatibleOsFamilyEntry): string {
	return typeof entry === 'string' ? entry : entry.id
}

function toFormValues(item: SoftwareDto): SoftwareFormValues {
	return {
		id: item.id,
		name: item.name,
		publisher: item.publisher,
		softwareType: item.softwareType,
		licenseModel: item.licenseModel,
		approvalStatus: item.approvalStatus ?? 'APPROVED',
		officialUrl: item.officialUrl ?? '',
		description: item.description ?? '',
		isActive: item.isActive ?? true,
		compatibleOsFamilies: (item.compatibleOsFamilies ?? []).map(entry =>
			resolveOsFamilyId(entry as CompatibleOsFamilyEntry)
		)
	}
}

export function SoftwareCatalogFormModal({
	open,
	editingItem,
	osFamilies,
	onClose
}: SoftwareCatalogFormModalProps) {
	const formDialogRef = useRef<ModalRef>(null)
	const [formValues, setFormValues] = useState<SoftwareFormValues>(() =>
		editingItem ? toFormValues(editingItem) : INITIAL_SOFTWARE_FORM
	)
	const [formError, setFormError] = useState<string | null>(null)
	const saveMutation = useSaveSoftwareMutation()

	const toggleOsFamily = (familyId: string) => {
		setFormValues(prev => {
			const exists = prev.compatibleOsFamilies.includes(familyId)
			return {
				...prev,
				compatibleOsFamilies: exists
					? prev.compatibleOsFamilies.filter(id => id !== familyId)
					: [...prev.compatibleOsFamilies, familyId]
			}
		})
	}

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const validationError = validateSoftwareForm(formValues)
		if (validationError) {
			setFormError(validationError)
			return
		}
		setFormError(null)
		try {
			await saveMutation.mutateAsync({
				id: formValues.id,
				payload: buildSoftwarePayload(formValues)
			})
			onClose()
		} catch (error) {
			setFormError(error instanceof Error ? error.message : 'No se pudo guardar el software.')
		}
	}

	return (
		<SoftwareModalFrame
			dialogRef={formDialogRef}
			open={open}
			onOpenChange={nextOpen => {
				if (!nextOpen) onClose()
			}}
			title={formValues.id ? 'Editar Software' : 'Registrar Nuevo Software'}
			subtitle="Define los metadatos del software en el catálogo corporativo."
			formError={formError}
			isSubmitting={saveMutation.isPending}
			submitText={formValues.id ? 'Guardar cambios' : 'Crear software'}
			onSubmit={handleSubmit}
			onClose={onClose}
		>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<CompactInput
					label="Nombre del software *"
					value={formValues.name}
					onChange={val => setFormValues(prev => ({ ...prev, name: val }))}
					required
					placeholder="Ej. Microsoft Office LTSC 2024"
				/>
				<CompactInput
					label="Fabricante / Editor *"
					value={formValues.publisher}
					onChange={val => setFormValues(prev => ({ ...prev, publisher: val }))}
					required
					placeholder="Ej. Microsoft"
				/>
				<SoftwareSelectField
					inModal
					label="Tipo de software *"
					value={formValues.softwareType}
					options={TYPE_OPTIONS}
					onValueChange={val =>
						setFormValues(prev => ({ ...prev, softwareType: val as SoftwareType }))
					}
				/>
				<SoftwareSelectField
					inModal
					label="Modelo de licenciamiento *"
					value={formValues.licenseModel}
					options={LICENSE_MODEL_OPTIONS}
					onValueChange={val =>
						setFormValues(prev => ({
							...prev,
							licenseModel: val as SoftwareLicenseModel
						}))
					}
				/>
				<SoftwareSelectField
					inModal
					label="Estado de aprobación"
					value={formValues.approvalStatus}
					options={APPROVAL_OPTIONS}
					onValueChange={val =>
						setFormValues(prev => ({
							...prev,
							approvalStatus: val as SoftwareApprovalStatus
						}))
					}
				/>
				<CompactInput
					label="URL oficial (opcional)"
					type="url"
					value={formValues.officialUrl}
					onChange={val => setFormValues(prev => ({ ...prev, officialUrl: val }))}
					placeholder="https://..."
				/>
			</div>

			{osFamilies.length > 0 && (
				<fieldset className="border-border space-y-2 rounded-lg border p-3">
					<legend className="px-1 text-xs font-medium">
						Familias de S.O. compatibles
					</legend>
					<div className="flex flex-wrap gap-3">
						{osFamilies.map(fam => (
							<Checkbox
								key={fam.id}
								id={`sw-os-family-${fam.id}`}
								name={`compatibleOs-${fam.id}`}
								text={fam.name}
								value={formValues.compatibleOsFamilies.includes(fam.id)}
								onChange={() => toggleOsFamily(fam.id)}
							/>
						))}
					</div>
				</fieldset>
			)}

			<CompactTextarea
				label="Descripción (opcional)"
				value={formValues.description}
				onChange={val => setFormValues(prev => ({ ...prev, description: val }))}
				placeholder="Notas técnicas, requisitos mínimos o alcance de uso..."
			/>

			<Checkbox
				id="sw-is-active"
				name="isActive"
				text="Software activo en el catálogo"
				value={formValues.isActive}
				onChange={e => setFormValues(prev => ({ ...prev, isActive: e.target.checked }))}
			/>
		</SoftwareModalFrame>
	)
}
