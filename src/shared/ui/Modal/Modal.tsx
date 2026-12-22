import { useCallback, useEffect, useImperativeHandle, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/lib/utils'
import './Modal.css'

export interface ModalRef {
	handleClose: () => void
	handleOpen: () => void
}

const modalSizes = {
	sm: 'max-w-md',
	md: 'max-w-lg',
	lg: 'max-w-2xl',
	xl: 'max-w-4xl',
	full: 'max-w-6xl'
} as const

export interface DialogProps {
	ref?: React.Ref<ModalRef>
	open?: boolean
	onOpenChange?: (open: boolean) => void
	size?: keyof typeof modalSizes
	closeOnBackdropClick?: boolean
	ariaLabel?: string
	ariaLabelledBy?: string
	className?: string
}

export function Dialog({
	children,
	ref,
	open,
	onOpenChange,
	size = 'lg',
	closeOnBackdropClick = true,
	ariaLabel,
	ariaLabelledBy,
	className
}: React.PropsWithChildren<DialogProps>) {
	const modalRef = useRef<HTMLDialogElement>(null)
	const previousFocusRef = useRef<HTMLElement | null>(null)

	const openDialog = useCallback(() => {
		const dialog = modalRef.current
		if (!dialog) return

		previousFocusRef.current =
			document.activeElement instanceof HTMLElement ? document.activeElement : null

		if (!dialog.open) {
			if (typeof dialog.showModal === 'function') {
				dialog.showModal()
			} else {
				dialog.setAttribute('open', '')
			}
			onOpenChange?.(true)
		}
	}, [onOpenChange])

	const closeDialog = useCallback(() => {
		const dialog = modalRef.current
		if (!dialog) return

		if (dialog.open || dialog.hasAttribute('open')) {
			if (typeof dialog.close === 'function') {
				dialog.close()
			} else {
				dialog.removeAttribute('open')
			}
			onOpenChange?.(false)
			previousFocusRef.current?.focus()
			previousFocusRef.current = null
		}
	}, [onOpenChange])

	useImperativeHandle(
		ref,
		() => ({
			handleOpen: openDialog,
			handleClose: closeDialog
		}),
		[openDialog, closeDialog]
	)

	useEffect(() => {
		if (open === undefined) return
		if (open) {
			openDialog()
		} else {
			closeDialog()
		}
	}, [open, openDialog, closeDialog])

	useEffect(() => {
		const dialog = modalRef.current
		if (!dialog) return

		const handleNativeClose = () => {
			onOpenChange?.(false)
			previousFocusRef.current?.focus()
			previousFocusRef.current = null
		}

		const handleNativeClick = (event: MouseEvent) => {
			if (closeOnBackdropClick && event.target === dialog) {
				closeDialog()
			}
		}

		dialog.addEventListener('close', handleNativeClose)
		dialog.addEventListener('click', handleNativeClick)
		return () => {
			dialog.removeEventListener('close', handleNativeClose)
			dialog.removeEventListener('click', handleNativeClick)
		}
	}, [closeDialog, closeOnBackdropClick, onOpenChange])

	return (
		<>
			{createPortal(
				<dialog
					ref={modalRef}
					aria-modal="true"
					aria-label={ariaLabel}
					aria-labelledby={ariaLabelledBy}
					className={cn(
						'modalDialog bg-card text-card-foreground border-border w-[calc(100vw-2rem)] rounded-xl border shadow-xl shadow-slate-500/40 backdrop:bg-black/50 dark:shadow-black/70',
						modalSizes[size],
						className
					)}
				>
					{children}
				</dialog>,
				document.body
			)}
		</>
	)
}
