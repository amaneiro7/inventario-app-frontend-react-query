import { useEffect } from 'react'

interface Props<T> {
	open: boolean
	onClose: (arg?: T) => void
	ref: React.RefObject<HTMLElement | null>
}

export function useCloseClickOrEscape<T>({ open, onClose, ref }: Props<T>) {
	useEffect(() => {
		if (!open) return
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				closeAndRemoveListener(event)
			}
		}

		const handleClickOutside = (event: MouseEvent) => {
			if (ref.current && !ref.current.contains(event.target as Node)) {
				closeAndRemoveListener(event)
			}
		}

		function closeAndRemoveListener(event: KeyboardEvent | MouseEvent) {
			document.removeEventListener('keydown', handleKeyDown)
			document.removeEventListener('mousedown', handleClickOutside)
			onClose(event as unknown as T)
		}

		document.addEventListener('keydown', handleKeyDown)
		document.addEventListener('mousedown', handleClickOutside)

		return () => {
			document.removeEventListener('mousedown', handleClickOutside)
			document.removeEventListener('keydown', handleKeyDown)
		}
	}, [onClose, open, ref])
}
