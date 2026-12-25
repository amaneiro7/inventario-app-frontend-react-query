import { useCallback, useEffect, useRef, useTransition } from 'react'
import { type NavigateOptions, type To, useLocation, useNavigate } from 'react-router-dom'
import { prefetchRoute } from '@/app/providers/routes/routePrefetch'
import { useNavigationProgressStore } from './useNavigationProgressStore'

function resolveTargetParts(to: To): { pathname: string; search: string } {
	if (typeof to === 'string') {
		const [pathAndQuery] = to.split('#')
		const [pathname = '', query = ''] = pathAndQuery.split('?')
		return { pathname, search: query ? `?${query}` : '' }
	}
	return {
		pathname: to.pathname ?? '',
		search: to.search ?? ''
	}
}

export function useTransitionNavigate() {
	const navigate = useNavigate()
	const location = useLocation()
	const [isPending, startTransition] = useTransition()
	const startNavigation = useNavigationProgressStore(state => state.startNavigation)
	const finishNavigation = useNavigationProgressStore(state => state.finishNavigation)
	const wasPendingRef = useRef(false)

	useEffect(() => {
		if (wasPendingRef.current && !isPending) {
			finishNavigation()
		}
		wasPendingRef.current = isPending
	}, [isPending, finishNavigation])

	const navigateWithFeedback = useCallback(
		(to: To, options?: NavigateOptions) => {
			const target = resolveTargetParts(to)
			const isSameLocation =
				target.pathname === location.pathname && target.search === location.search

			if (isSameLocation) {
				navigate(to, options)
				return
			}

			if (target.pathname) {
				prefetchRoute(target.pathname)
				startNavigation(target.pathname)
			}

			startTransition(() => {
				navigate(to, options)
			})
		},
		[location.pathname, location.search, navigate, startNavigation]
	)

	return { navigateWithFeedback, isPending }
}
