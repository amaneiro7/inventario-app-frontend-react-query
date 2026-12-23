import axios from 'axios'
import { api } from './axios.config'

export type BackendHealthStatus = 'ok' | 'degraded' | 'error'

export interface BackendHealthResponse {
	status: BackendHealthStatus
	timestamp: string
	uptimeSeconds: number
	services: {
		postgres?: string
		redis?: string
		rabbitmq?: string
		mongo?: string
		[key: string]: string | undefined
	}
}

/**
 * Consulta el endpoint público de salud del backend (`GET /api/v1/health`).
 * Soporta tanto respuestas `200` (`ok` / `degraded`) como `503` (`error`).
 */
export async function fetchBackendHealth(
	signal?: AbortSignal
): Promise<BackendHealthResponse | null> {
	try {
		const response = await api.get<BackendHealthResponse>('/health', {
			signal,
			timeout: 5000,
			validateStatus: status => status === 200 || status === 503
		})
		return response.data ?? null
	} catch (error) {
		if (axios.isAxiosError(error) && error.response?.status === 503) {
			return (
				(error.response.data as BackendHealthResponse | undefined) ?? {
					status: 'error',
					timestamp: new Date().toISOString(),
					uptimeSeconds: 0,
					services: {}
				}
			)
		}
		return null
	}
}
