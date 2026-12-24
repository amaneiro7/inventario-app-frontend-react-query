import { type ReactNode, useId } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import Button, { IconButton } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import Typography from '@/shared/ui/Typography'

interface SoftwareModalFrameProps {
	dialogRef: React.RefObject<ModalRef | null>
	open: boolean
	onOpenChange: (open: boolean) => void
	title: string
	subtitle?: string
	formError?: string | null
	formErrorTitle?: string
	isSubmitting?: boolean
	submitText: string
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
	onClose: () => void
	size?: 'sm' | 'md' | 'lg' | 'xl'
	children: ReactNode
}

export function SoftwareModalFrame({
	dialogRef,
	open,
	onOpenChange,
	title,
	subtitle,
	formError,
	formErrorTitle = 'Revisa los datos',
	isSubmitting = false,
	submitText,
	onSubmit,
	onClose,
	size = 'lg',
	children
}: SoftwareModalFrameProps) {
	const titleId = useId()

	return (
		<Dialog
			ref={dialogRef}
			open={open}
			onOpenChange={onOpenChange}
			size={size}
			ariaLabelledBy={titleId}
		>
			<div className="bg-azul flex items-start justify-between gap-4 rounded-t-xl px-5 py-4 text-white dark:bg-slate-900">
				<div>
					<Typography id={titleId} variant="h3" color="white">
						{title}
					</Typography>
					{subtitle && (
						<p className="mt-0.5 text-xs text-white/80">{subtitle}</p>
					)}
				</div>
				<IconButton
					label="Cerrar diálogo"
					size="sm"
					color="ghost"
					onClick={onClose}
					className="border-transparent text-white/80 hover:bg-white/10 hover:text-white"
					icon={<Icon name="x" className="h-4 w-4" />}
				/>
			</div>

			<form onSubmit={onSubmit} className="space-y-4 p-5">
				{formError && (
					<Alert variant="destructive">
						<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
						<AlertTitle as="h4">{formErrorTitle}</AlertTitle>
						<AlertDescription>{formError}</AlertDescription>
					</Alert>
				)}

				{children}

				<div className="border-border flex flex-wrap justify-end gap-2 border-t pt-4">
					<Button
						type="button"
						color="gray"
						buttonSize="medium"
						size="content"
						text="Cancelar"
						onClick={onClose}
						disabled={isSubmitting}
					/>
					<Button
						type="submit"
						color="blue"
						buttonSize="medium"
						size="content"
						text={isSubmitting ? 'Guardando...' : submitText}
						disabled={isSubmitting}
					/>
				</div>
			</form>
		</Dialog>
	)
}
