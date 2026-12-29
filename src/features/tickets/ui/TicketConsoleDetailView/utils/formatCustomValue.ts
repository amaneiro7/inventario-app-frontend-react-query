/**
 * Formatea el valor de un campo personalizado de ticket para su visualización.
 */
export function formatCustomValue(value: unknown): string {
	if (value === null || value === undefined || value === '') return '—'
	if (typeof value === 'boolean') return value ? 'Sí' : 'No'
	if (Array.isArray(value)) return value.join(', ')
	if (typeof value === 'object') return JSON.stringify(value)
	return String(value)
}
