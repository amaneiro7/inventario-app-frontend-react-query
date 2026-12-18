import React, { useCallback, useImperativeHandle, forwardRef, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useCloseClickOrEscape } from '@/shared/lib/hooks/useCloseClickOrEscape'
import { CloseIcon } from '@/shared/ui/icon/CloseIcon'

type Props = React.PropsWithChildren<
	React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>
>

export interface FilterAsideRef {
	handleOpen: () => void
}

export const FilterAside = forwardRef(
	({ children, ...props }: Props, ref: React.Ref<FilterAsideRef>): React.ReactPortal | null => {
		const asideRef = useRef<HTMLElement>(null)
		const triggerRef = useRef<HTMLElement | null>(null)
		const [open, setOpen] = useState(false)

		const handleOpen = useCallback(() => {
			triggerRef.current = document.activeElement as HTMLElement
			setOpen(true)
			asideRef.current?.focus()
		}, [])

		const handleClose = useCallback(() => {
			setOpen(false)
			triggerRef.current?.focus()
		}, [])

		useImperativeHandle(
			ref,
			() => ({
				handleOpen
			}),
			[handleOpen]
		)

		useCloseClickOrEscape({ open, onClose: handleClose, ref: asideRef })

		return createPortal(
			<aside
				id="aside-filters"
				ref={asideRef}
				data-open={open}
				className={`filterAsideTransition bg-card text-card-foreground border-border fixed top-20 right-0 z-50 mb-2 flex w-96 max-w-sm min-w-fit flex-col gap-4 rounded-lg border p-4 pl-6 shadow-xl transition-transform duration-300 ease-in-out will-change-transform ${open ? 'open' : 'close'}`}
				aria-labelledby="filter-heading"
				tabIndex={-1}
				{...props}
			>
				<header className="flex items-center justify-between">
					<button
						type="button"
						onClick={handleClose}
						title="Cerrar panel de filtros"
						aria-label="Cerrar Filtros"
						className="top-0 left-0 z-30 block cursor-pointer self-start p-1"
					>
						<CloseIcon className="h-8 w-8 rounded-full p-1 text-gray-800/55 transition-colors hover:bg-gray-200 dark:text-slate-300 dark:hover:bg-slate-800" />
					</button>
				</header>
				<div
					className="flex h-full w-full flex-col gap-4 overflow-auto overscroll-auto p-1 pr-4"
					id="filter-content"
				>
					{children}
				</div>
			</aside>,
			document.body
		)
	}
)

FilterAside.displayName = 'FilterAside'
