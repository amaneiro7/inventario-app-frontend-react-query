import { useRef, useState } from 'react'
import { validateTicketAttachmentFile } from '@/entities/ticket/domain/value-object/TicketAttachmentFile'
import {
	useDownloadTicketAttachment,
	useUploadTicketAttachment
} from '@/entities/ticket/infra/useTicketQueries'

/**
 * Encapsula la validación, carga y descarga de archivos adjuntos de un ticket.
 */
export const useTicketAttachments = (ticketId: string) => {
	const inputRef = useRef<HTMLInputElement>(null)
	const [fileError, setFileError] = useState<string | null>(null)
	const uploadMutation = useUploadTicketAttachment()
	const downloadMutation = useDownloadTicketAttachment()

	const openFilePicker = () => {
		inputRef.current?.click()
	}

	const handleFileSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0] ?? null
		event.target.value = ''
		if (!file) return

		const validationError = validateTicketAttachmentFile(file)
		if (validationError) {
			setFileError(validationError)
			return
		}
		setFileError(null)
		try {
			await uploadMutation.mutateAsync({ ticketId, file })
		} catch {
			// Notificado por el hook
		}
	}

	const handleDownloadAttachment = (attachmentId: string, fallbackName: string) => {
		downloadMutation.mutate({
			ticketId,
			attachmentId,
			fallbackName
		})
	}

	return {
		inputRef,
		fileError,
		isUploading: uploadMutation.isPending,
		isDownloading: downloadMutation.isPending,
		openFilePicker,
		handleFileSelected,
		handleDownloadAttachment
	}
}
