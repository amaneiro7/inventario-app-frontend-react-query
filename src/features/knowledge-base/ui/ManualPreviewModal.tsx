import { useRef } from 'react'
import {
	hasManualPdf,
	MANUAL_FORMAT_LABELS,
	MANUAL_TYPE_LABELS,
	type ManualDto
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import Typography from '@/shared/ui/Typography'

interface ManualPreviewModalProps {
	manual: ManualDto
	canDownload: boolean
	onDownloadPdf: (item: ManualDto) => void
	onClose: () => void
}

export function ManualPreviewModal({
	manual,
	canDownload,
	onDownloadPdf,
	onClose
}: ManualPreviewModalProps) {
	const viewDialogRef = useRef<ModalRef>(null)

	return (
		<Dialog
			ref={viewDialogRef}
			open
			onOpenChange={open => {
				if (!open) onClose()
			}}
			size="xl"
			ariaLabel={`Detalle de ${manual.title}`}
		>
			<div className="bg-azul flex items-start justify-between gap-4 rounded-t-xl px-5 py-4 text-white dark:bg-slate-900">
				<div className="space-y-1">
					<Typography variant="h3" color="white">
						{manual.title}
					</Typography>
					<p className="text-xs text-white/80">
						{MANUAL_TYPE_LABELS[manual.manualType]} ·{' '}
						{MANUAL_FORMAT_LABELS[manual.format]} · v{manual.documentVersion}
					</p>
				</div>
				<button
					type="button"
					aria-label="Cerrar lectura de manual"
					onClick={onClose}
					className="rounded-md p-1 text-white/80 hover:bg-white/10 hover:text-white"
				>
					<Icon name="x" aria-hidden="true" className="h-4 w-4" />
				</button>
			</div>
			<div className="space-y-4 p-5">
				{manual.summary && (
					<p className="text-muted-foreground text-sm">{manual.summary}</p>
				)}
				{manual.content ? (
					<pre className="bg-muted/50 border-border max-h-96 overflow-y-auto rounded-lg border p-4 font-sans text-sm whitespace-pre-wrap">
						{manual.content}
					</pre>
				) : (
					<p className="text-muted-foreground text-xs italic">
						Este manual no contiene texto Markdown; consulta el documento PDF adjunto.
					</p>
				)}
				<div className="border-border flex flex-wrap justify-end gap-2 border-t pt-4">
					{canDownload && hasManualPdf(manual) && (
						<Button
							type="button"
							color="blue"
							buttonSize="medium"
							size="content"
							text="Descargar PDF"
							onClick={() => onDownloadPdf(manual)}
							icon={<Icon name="download" aria-hidden="true" className="h-4 w-4" />}
						/>
					)}
					<Button
						type="button"
						color="gray"
						buttonSize="medium"
						size="content"
						text="Cerrar"
						onClick={onClose}
					/>
				</div>
			</div>
		</Dialog>
	)
}
