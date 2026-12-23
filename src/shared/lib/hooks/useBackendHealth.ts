import { useEffect, useState } from 'react'
import { type BackendHealthResponse, fetchBackendHealth } from '@/shared/api/healthService'

/**
 * Hook liviano que consulta periódicamente `GET /api/v1/health` cuando hay conectividad de red
 * para detectar estados degradados o caída parcial de servicios del backend.
 */
export function useBackendHealth({
	enabled = true,
	pollIntervalMs = 60_000
}: {
	enabled?: boolean
	pollIntervalMs?: number
} = {}): BackendHealthResponse | null {
	const [health, setHealth] = useState<BackendHealthResponse | null>(null)

	useEffect(() => {
		if (!enabled || typeof window === 'undefined') {
			return
		}

		let active = true
		const controller = new AbortController()

		const check = async () => {
			const result = await fetchBackendHealth(controller.signal)
			if (active) {
				setHealth(result)
			}
		}

		void check()
		const interval = window.setInterval(() => {
			void check()
		}, pollIntervalMs)

		return () => {
			active = false
			controller.abort()
			window.clearInterval(interval)
		}
	}, [enabled, pollIntervalMs])

	return enabled ? health : null
}
