import { useRef, useState } from 'react'
import {
	KNOWN_ERROR_STATUS_LABELS,
	KNOWN_ERROR_STATUSES,
	type KnownErrorDto,
	type KnownErrorStatus
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import { useVerifyKnownErrorMutation } from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import { SoftwareModalFrame } from '@/features/software-management/ui/SoftwareModalFrame'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'

interface KnownErrorVerifyModalProps {
	item: KnownErrorDto
	onClose: () => void
}

const STATUS_OPTIONS = KNOWN_ERROR_STATUSES.map(value => ({
	value,
	label: KNOWN_ERROR_STATUS_LABELS[value]
}))

export function KnownErrorVerifyModal({ item, onClose }: KnownErrorVerifyModalProps) {
	const verifyDialogRef = useRef<ModalRef>(null)
	const [verifyStatus, setVerifyStatus] = useState<KnownErrorStatus>(() =>
		item.status === 'ACTIVE' ? 'MITIGATED' : 'ACTIVE'
	)
	const [verifyError, setVerifyError] = useState<string | null>(null)
	const verifyMutation = useVerifyKnownErrorMutation()

	const handleVerifySubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		setVerifyError(null)
		try {
			await verifyMutation.mutateAsync({ id: item.id, status: verifyStatus })
			onClose()
		} catch (error) {
			setVerifyError(
				error instanceof Error ? error.message : 'No se pudo verificar el error.'
			)
		}
	}

	return (
		<SoftwareModalFrame
			dialogRef={verifyDialogRef}
			open
			onOpenChange={open => {
				if (!open) onClose()
			}}
			size="md"
			title="Verificar / Cambiar estado"
			subtitle={`${item.code} — ${item.title}`}
			formError={verifyError}
			isSubmitting={verifyMutation.isPending}
			submitText="Actualizar estado"
			onSubmit={handleVerifySubmit}
			onClose={onClose}
		>
			<SoftwareSelectField
				inModal
				label="Estado del error conocido"
				value={verifyStatus}
				options={STATUS_OPTIONS}
				onValueChange={val => setVerifyStatus(val as KnownErrorStatus)}
			/>
		</SoftwareModalFrame>
	)
}
