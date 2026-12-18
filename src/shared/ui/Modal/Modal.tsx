import { useImperativeHandle, useRef } from 'react'
import { createPortal } from 'react-dom'
import './Modal.css'

export interface ModalRef {
	handleClose: () => void
	handleOpen: () => void
}

export function Dialog({ children, ref }: React.PropsWithChildren<{ ref: React.Ref<ModalRef> }>) {
	const modalRef = useRef<HTMLDialogElement>(null)

	useImperativeHandle(ref, () => {
		return {
			handleOpen() {
				modalRef.current?.showModal()
			},
			handleClose() {
				modalRef.current?.close()
			}
		}
	}, [])

	return (
		<>
			{createPortal(
				<dialog
					ref={modalRef}
					className="modalDialog bg-card text-card-foreground border-border w-1/2 rounded-xl border shadow-xl shadow-slate-500/40 backdrop:bg-black/50 dark:shadow-black/70"
				>
					{children}
				</dialog>,
				document.body
			)}
		</>
	)
}
