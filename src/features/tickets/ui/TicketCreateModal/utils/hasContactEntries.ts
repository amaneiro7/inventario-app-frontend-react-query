export function hasContactEntries(value?: string[] | string | null): boolean {
	if (!value) return false
	if (Array.isArray(value)) {
		return value.some(item => String(item).trim().length > 0)
	}
	return String(value).trim().length > 0
}