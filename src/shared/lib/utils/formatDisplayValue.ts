/**
 * Helper function to render a history or detail value safely, handling arrays (comma-separated),
 * booleans, nullish values, and plain objects without `[object Object]`.
 * @param value - The value to render.
 * @returns A human-readable string representation of the value.
 */
export const formatDisplayValue = (value: unknown): string => {
	if (value === null || value === undefined || value === '') {
		return 'Sin asignar'
	}
	if (Array.isArray(value)) {
		if (value.length === 0) return 'Sin asignar'
		return value.map(item => formatDisplayValue(item)).join(', ')
	}
	if (typeof value === 'boolean') {
		return value ? 'Sí' : 'No'
	}
	if (typeof value === 'object') {
		try {
			return JSON.stringify(value)
		} catch {
			return 'Valor complejo'
		}
	}
	return String(value)
}
