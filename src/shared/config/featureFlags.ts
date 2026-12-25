export const resolveBooleanFlag = (rawValue?: string, defaultValue = false): boolean => {
	if (!rawValue) return defaultValue
	const normalized = rawValue.trim().toLowerCase()
	if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true
	if (normalized === 'false' || normalized === '0' || normalized === 'no') return false
	return defaultValue
}

export const FEATURE_FLAGS = {
	tickets: resolveBooleanFlag(import.meta.env.VITE_ENABLE_TICKETS, false),
	ultraVnc: resolveBooleanFlag(import.meta.env.VITE_ENABLE_ULTRAVNC, false),
	ldapLogin: resolveBooleanFlag(import.meta.env.VITE_ENABLE_LDAP_LOGIN, false)
} as const
