import { useRef, useState } from 'react'
import { type SoftwareAssignmentDto } from '@/entities/software/domain/software.types'
import { useUnassignSoftwareMutation } from '@/entities/software/infra/useSoftwareQueries'
import { CompactTextarea } from '@/shared/ui/Input/CompactField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import { SoftwareModalFrame } from './SoftwareModalFrame'
import { SoftwareSelectField } from './SoftwareSelectField'

interface SoftwareUnassignModalProps {
	target: SoftwareAssignmentDto
	onClose: () => void
}

const UNASSIGN_STATUS_OPTIONS = [
	{ value: 'UNINSTALLED', label: 'Desinstalado' },
	{ value: 'REVOKED', label: 'Revocado' }
]

export function SoftwareUnassignModal({ target, onClose }: SoftwareUnassignModalProps) {
	const unassignDialogRef = useRef<ModalRef>(null)
	const [unassignStatus, setUnassignStatus] = useState<'UNINSTALLED' | 'REVOKED'>('UNINSTALLED')
	const [unassignNotes, setUnassignNotes] = useState('')
	const [unassignError, setUnassignError] = useState<string | null>(null)
	const unassignMutation = useUnassignSoftwareMutation()

	const handleUnassignSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		setUnassignError(null)
		try {
			await unassignMutation.mutateAsync({
				id: target.id,
				payload: {
					status: unassignStatus,
					notes: unassignNotes.trim() || undefined
				}
			})
			onClose()
		} catch (error) {
			setUnassignError(
				error instanceof Error ? error.message : 'No se pudo finalizar la asignación.'
			)
		}
	}

	return (
		<SoftwareModalFrame
			dialogRef={unassignDialogRef}
			open
			onOpenChange={open => {
				if (!open) onClose()
			}}
			size="md"
			title="Desasignar / Revocar Software"
			subtitle={`Software: ${target.software?.name ?? target.softwareId}`}
			formError={unassignError}
			isSubmitting={unassignMutation.isPending}
			submitText="Confirmar baja"
			onSubmit={handleUnassignSubmit}
			onClose={onClose}
		>
			<SoftwareSelectField
				inModal
				label="Motivo de finalización"
				value={unassignStatus}
				options={UNASSIGN_STATUS_OPTIONS}
				onValueChange={val => setUnassignStatus(val as 'UNINSTALLED' | 'REVOKED')}
			/>
			<CompactTextarea
				label="Notas de cierre (opcional)"
				value={unassignNotes}
				onChange={setUnassignNotes}
				placeholder="Motivo de desinstalación o revocación de licencia..."
			/>
		</SoftwareModalFrame>
	)
}
