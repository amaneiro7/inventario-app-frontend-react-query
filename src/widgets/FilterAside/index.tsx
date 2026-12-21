import React, { useCallback, useImperativeHandle, forwardRef, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useCloseClickOrEscape } from '@/shared/lib/hooks/useCloseClickOrEscape'
import { IconButton } from '@/shared/ui/Button'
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
		const lastOutsideButtonRef = useRef<Element | null>(null)
		const lastOutsideCloseAtRef = useRef<number>(0)
		const [open, setOpen] = useState(false)

		const handleOpen = useCallback(() => {
			const closedJustNowByTrigger =
				lastOutsideButtonRef.current !== null &&
				Date.now() - lastOutsideCloseAtRef.current < 400 &&
				(!document.activeElement ||
					document.activeElement === document.body ||
					document.activeElement === lastOutsideButtonRef.current)

			lastOutsideButtonRef.current = null
			lastOutsideCloseAtRef.current = 0

			if (closedJustNowByTrigger) {
				return
			}

			triggerRef.current = document.activeElement as HTMLElement
			setOpen(true)
			asideRef.current?.focus()
		}, [])

		const handleClose = useCallback((event?: KeyboardEvent | MouseEvent) => {
			if (event && 'target' in event && event.target instanceof Element && event.type === 'mousedown') {
				lastOutsideButtonRef.current = event.target.closest('button, [role="button"]')
				lastOutsideCloseAtRef.current = Date.now()
			} else {
				lastOutsideButtonRef.current = null
				lastOutsideCloseAtRef.current = 0
			}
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

		useCloseClickOrEscape<KeyboardEvent | MouseEvent>({
			open,
			onClose: handleClose,
			ref: asideRef
		})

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
					<IconButton
						label="Cerrar panel de filtros"
						color="ghost"
						size="sm"
						onClick={() => handleClose()}
						icon={<CloseIcon className="h-5 w-5" />}
					/>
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
