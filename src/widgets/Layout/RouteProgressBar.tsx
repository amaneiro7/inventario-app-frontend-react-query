import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useNavigationProgressStore } from '@/shared/lib/navigation/useNavigationProgressStore'

const SAFETY_TIMEOUT_MS = 12_000

export function RouteProgressBar() {
	const pendingPath = useNavigationProgressStore(state => state.pendingPath)
	const finishNavigation = useNavigationProgressStore(state => state.finishNavigation)
	const location = useLocation()
	const prevLocationRef = useRef({
		key: location.key,
		pathname: location.pathname,
		search: location.search
	})

	useEffect(() => {
		const prev = prevLocationRef.current
		const hasChanged =
			prev.key !== location.key ||
			prev.pathname !== location.pathname ||
			prev.search !== location.search

		if (hasChanged) {
			prevLocationRef.current = {
				key: location.key,
				pathname: location.pathname,
				search: location.search
			}
			finishNavigation()
		}
	}, [location.key, location.pathname, location.search, finishNavigation])

	useEffect(() => {
		if (!pendingPath) return
		const timer = window.setTimeout(() => {
			finishNavigation()
		}, SAFETY_TIMEOUT_MS)
		return () => window.clearTimeout(timer)
	}, [pendingPath, finishNavigation])

	if (!pendingPath) return null

	return (
		<output
			aria-live="polite"
			className="bg-naranja/20 pointer-events-none fixed inset-x-0 top-0 z-[70] block h-[3px] overflow-hidden"
		>
			<div className="table-progress-bar bg-naranja h-full w-1/3 rounded-full" />
			<span className="sr-only">Cargando sección...</span>
		</output>
	)
}
