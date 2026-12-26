import { memo, useRef, useState } from 'react'
import { Download, Paperclip } from 'lucide-react'
import type { TicketAttachmentDto } from '@/entities/ticket/domain/ticket.types'
import { validateTicketAttachmentFile } from '@/entities/ticket/domain/value-object/TicketAttachmentFile'
import {
	useDownloadTicketAttachment,
	useUploadTicketAttachment
} from '@/entities/ticket/infra/useTicketQueries'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'

interface TicketAttachmentsPanelProps {
	ticketId: string
	attachments: TicketAttachmentDto[]
	canUpload: boolean
}

function formatSize(bytes?: number | null): string {
	if (!bytes) return ''
	if (bytes < 1024) return `${bytes} B`
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export const TicketAttachmentsPanel = memo(
	({ ticketId, attachments, canUpload }: TicketAttachmentsPanelProps) => {
		const inputRef = useRef<HTMLInputElement>(null)
		const [fileError, setFileError] = useState<string | null>(null)
		const uploadMutation = useUploadTicketAttachment()
		const downloadMutation = useDownloadTicketAttachment()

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

		return (
			<div className="space-y-3">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h3 className="text-foreground flex items-center gap-1.5 text-sm font-semibold">
						<Paperclip className="h-4 w-4" aria-hidden="true" />
						Adjuntos ({attachments.length})
					</h3>
					{canUpload && (
						<>
							<input
								ref={inputRef}
								type="file"
								accept=".jpg,.jpeg,.png,.webp,.pdf"
								className="hidden"
								onChange={handleFileSelected}
							/>
							<button
								type="button"
								disabled={uploadMutation.isPending}
								onClick={() => inputRef.current?.click()}
								className="border-border bg-background hover:bg-muted inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
							>
								{uploadMutation.isPending ? (
									<CircleSpinningIcon width={14} />
								) : (
									<Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
								)}
								{uploadMutation.isPending ? 'Subiendo...' : 'Adjuntar archivo'}
							</button>
						</>
					)}
				</div>

				{canUpload && (
					<p className="text-muted-foreground text-[11px]">
						Formatos permitidos: JPG, PNG, WebP o PDF (máximo 10 MB).
					</p>
				)}

				{fileError && (
					<p role="alert" className="text-destructive text-xs font-medium">
						{fileError}
					</p>
				)}

				{attachments.length === 0 ? (
					<p className="text-muted-foreground text-xs">No hay archivos adjuntos.</p>
				) : (
					<ul className="divide-border border-border divide-y rounded-lg border">
						{attachments.map(att => (
							<li
								key={att.id}
								className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
							>
								<div className="min-w-0">
									<p className="text-foreground truncate font-medium">
										{att.fileName}
									</p>
									<p className="text-muted-foreground text-[11px]">
										{[
											formatSize(att.sizeBytes),
											formatDateTime(att.createdAt),
											att.uploadedBy?.userName
										]
											.filter(Boolean)
											.join(' · ')}
									</p>
								</div>
								<button
									type="button"
									disabled={downloadMutation.isPending}
									onClick={() =>
										downloadMutation.mutate({
											ticketId,
											attachmentId: att.id,
											fallbackName: att.fileName
										})
									}
									className="text-azul dark:text-azul-300 inline-flex shrink-0 items-center gap-1 font-medium hover:underline disabled:opacity-50"
								>
									<Download className="h-3.5 w-3.5" aria-hidden="true" />
									Descargar
								</button>
							</li>
						))}
					</ul>
				)}
			</div>
		)
	}
)

TicketAttachmentsPanel.displayName = 'TicketAttachmentsPanel'
