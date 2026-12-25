import { useRef } from 'react'
import {
	KNOWN_ERROR_SEVERITY_LABELS,
	KNOWN_ERROR_STATUS_LABELS,
	type KnownErrorDto
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import Button, { IconButton } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import Typography from '@/shared/ui/Typography'

interface KnownErrorDetailModalProps {
	item: KnownErrorDto
	onClose: () => void
}

export function KnownErrorDetailModal({ item, onClose }: KnownErrorDetailModalProps) {
	const viewDialogRef = useRef<ModalRef>(null)

	return (
		<Dialog
			ref={viewDialogRef}
			open
			onOpenChange={open => {
				if (!open) onClose()
			}}
			size="xl"
			ariaLabel={`Detalle de ${item.code}`}
		>
			<div className="bg-azul flex items-start justify-between gap-4 rounded-t-xl px-5 py-4 text-white dark:bg-slate-900">
				<div className="space-y-1">
					<Typography variant="h3" color="white">
						{item.code} · {item.title}
					</Typography>
					<p className="text-xs text-white/80">
						Severidad: {KNOWN_ERROR_SEVERITY_LABELS[item.severity]} · Estado:{' '}
						{KNOWN_ERROR_STATUS_LABELS[item.status]} · Ocurrencias:{' '}
						{item.occurrenceCount}
					</p>
				</div>
				<IconButton
					label="Cerrar detalle de error"
					size="sm"
					color="ghost"
					onClick={onClose}
					className="border-transparent text-white/80 hover:bg-white/10 hover:text-white"
					icon={<Icon name="x" className="h-4 w-4" />}
				/>
			</div>
			<div className="space-y-4 p-5 text-sm">
				<div>
					<h4 className="font-semibold">Síntomas</h4>
					<p className="text-muted-foreground whitespace-pre-wrap">{item.symptoms}</p>
				</div>
				{item.rootCause && (
					<div>
						<h4 className="font-semibold">Causa raíz</h4>
						<p className="text-muted-foreground whitespace-pre-wrap">
							{item.rootCause}
						</p>
					</div>
				)}
				<div>
					<h4 className="font-semibold">Pasos de resolución</h4>
					<p className="bg-muted/50 border-border rounded-lg border p-3 whitespace-pre-wrap">
						{item.resolutionSteps}
					</p>
				</div>
				{item.workaround && (
					<div>
						<h4 className="font-semibold">Solución temporal (Workaround)</h4>
						<p className="text-muted-foreground whitespace-pre-wrap">
							{item.workaround}
						</p>
					</div>
				)}
				<div className="border-border flex justify-end border-t pt-4">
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
