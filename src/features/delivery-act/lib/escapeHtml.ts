/**
 * Escapa caracteres HTML especiales para interpolación segura en plantillas imprimibles.
 */
export function escapeHtml(value: unknown): string {
	if (value === null || value === undefined) return ''
	return String(value)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;')
}

/**
 * Formatea una fecha en formato DD/MM/YYYY usando la hora local.
 */
export function formatTodayDDMMYYYY(date: Date = new Date()): string {
	const day = String(date.getDate()).padStart(2, '0')
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const year = String(date.getFullYear())
	return `${day}/${month}/${year}`
}

/**
 * Formatea una cédula numérica venezolana con separadores de miles (ej. 17088732 -> 17.088.732).
 */
export function formatCedulaNumber(cedula: string | number | null | undefined): string {
	if (cedula === null || cedula === undefined) return ''
	const raw = String(cedula).trim()
	if (!raw) return ''
	if (!/^\d+$/.test(raw)) return raw
	return Number(raw).toLocaleString('es-VE')
}

/**
 * Resuelve la URL de un recurso estático relativa al origen actual para documentos `srcdoc`.
 */
export function resolveAssetUrl(assetPath: string): string {
	if (!assetPath) return ''
	if (/^(https?:|data:|blob:)/i.test(assetPath)) {
		return assetPath
	}
	if (typeof window !== 'undefined' && window.location?.origin) {
		return new URL(assetPath, window.location.origin).href
	}
	return assetPath
}
