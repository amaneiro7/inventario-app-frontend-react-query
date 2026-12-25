import { useRef, useState } from 'react'
import {
	MANUAL_STATUS_LABELS,
	MANUAL_STATUSES,
	type ManualDto,
	type ManualStatus
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import { usePublishManualMutation } from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import { SoftwareModalFrame } from '@/features/software-management/ui/SoftwareModalFrame'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'

interface ManualPublishModalProps {
	manual: ManualDto
	onClose: () => void
}

const STATUS_OPTIONS = MANUAL_STATUSES.map(value => ({
	value,
	label: MANUAL_STATUS_LABELS[value]
}))

export function ManualPublishModal({ manual, onClose }: ManualPublishModalProps) {
	const publishDialogRef = useRef<ModalRef>(null)
	const [publishStatus, setPublishStatus] = useState<ManualStatus>(() =>
		manual.status === 'PUBLISHED' ? 'ARCHIVED' : 'PUBLISHED'
	)
	const [publishError, setPublishError] = useState<string | null>(null)
	const publishMutation = usePublishManualMutation()

	const handlePublishSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		setPublishError(null)
		try {
			await publishMutation.mutateAsync({
				id: manual.id,
				status: publishStatus,
				manual
			})
			onClose()
		} catch (error) {
			setPublishError(
				error instanceof Error ? error.message : 'No se pudo actualizar el estado.'
			)
		}
	}

	return (
		<SoftwareModalFrame
			dialogRef={publishDialogRef}
			open
			onOpenChange={open => {
				if (!open) onClose()
			}}
			size="md"
			title="Cambiar estado de publicación"
			subtitle={manual.title}
			formError={publishError}
			isSubmitting={publishMutation.isPending}
			submitText="Actualizar estado"
			onSubmit={handlePublishSubmit}
			onClose={onClose}
		>
			<SoftwareSelectField
				inModal
				label="Estado del manual"
				value={publishStatus}
				options={STATUS_OPTIONS}
				onValueChange={val => setPublishStatus(val as ManualStatus)}
			/>
		</SoftwareModalFrame>
	)
}
