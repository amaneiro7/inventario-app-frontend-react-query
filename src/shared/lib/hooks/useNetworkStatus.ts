import { useEffect, useRef, useState } from 'react'

export interface NetworkStatus {
	isOnline: boolean
	justReconnected: boolean
}

const getInitialOnlineState = (): boolean => {
	if (typeof navigator === 'undefined') return true
	return navigator.onLine
}

/**
 * Hook que monitoriza el estado de conectividad del navegador (`online` / `offline`)
 * y expone brevemente `justReconnected` tras recuperar la conexión.
 */
export function useNetworkStatus(reconnectedDurationMs = 4000): NetworkStatus {
	const [isOnline, setIsOnline] = useState<boolean>(getInitialOnlineState)
	const [justReconnected, setJustReconnected] = useState(false)
	const wasOfflineRef = useRef(!getInitialOnlineState())
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	useEffect(() => {
		if (typeof window === 'undefined') return

		const handleOffline = () => {
			if (timerRef.current) {
				clearTimeout(timerRef.current)
				timerRef.current = null
			}
			wasOfflineRef.current = true
			setJustReconnected(false)
			setIsOnline(false)
		}

		const handleOnline = () => {
			setIsOnline(true)
			if (wasOfflineRef.current) {
				wasOfflineRef.current = false
				setJustReconnected(true)
				timerRef.current = setTimeout(() => {
					setJustReconnected(false)
					timerRef.current = null
				}, reconnectedDurationMs)
			}
		}

		window.addEventListener('offline', handleOffline)
		window.addEventListener('online', handleOnline)

		return () => {
			window.removeEventListener('offline', handleOffline)
			window.removeEventListener('online', handleOnline)
			if (timerRef.current) {
				clearTimeout(timerRef.current)
			}
		}
	}, [reconnectedDurationMs])

	return { isOnline, justReconnected }
}
