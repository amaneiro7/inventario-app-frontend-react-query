/**
 * Formatea el valor de un campo personalizado del ticket para su visualización en el portal.
 */
export const formatCustomFieldValue = (value: unknown): string => {
	if (value === null || value === undefined || value === '') return '—'
	if (typeof value === 'boolean') return value ? 'Sí' : 'No'
	if (Array.isArray(value)) return value.join(', ')
	if (typeof value === 'object') return JSON.stringify(value)
	return String(value)
}
