import * as Sentry from '@sentry/react'

let isInitialized = false

/**
 * Inicializa el monitoreo de errores compatible con GlitchTip/Sentry
 * únicamente cuando `VITE_GLITCHTIP_DSN` está configurado.
 */
export function initErrorMonitoring(): boolean {
	if (isInitialized) return true

	const dsn = import.meta.env.VITE_GLITCHTIP_DSN?.trim()
	if (!dsn) return false

	Sentry.init({
		dsn,
		environment: import.meta.env.VITE_GLITCHTIP_ENVIRONMENT?.trim() || import.meta.env.MODE,
		tracesSampleRate: 0.1
	})

	isInitialized = true
	return true
}

/**
 * Reporta una excepción capturada hacia GlitchTip/Sentry si el monitoreo está activo.
 */
export function captureClientError(
	error: unknown,
	extra?: Record<string, unknown>
): void {
	if (!isInitialized) return

	Sentry.captureException(error, extra ? { extra } : undefined)
}
