export const DEFAULT_MIN_COLUMN_WIDTH = 64
export const DEFAULT_MAX_COLUMN_WIDTH = 640

/**
 * Clamps a candidate column width into `[minWidth, maxWidth]` rounded to whole pixels.
 * Falls back to `minWidth` if `width` is not finite.
 */
export function clampColumnWidth(
	width: number,
	minWidth: number = DEFAULT_MIN_COLUMN_WIDTH,
	maxWidth: number = DEFAULT_MAX_COLUMN_WIDTH
): number {
	const safeMin = Number.isFinite(minWidth) ? Math.round(minWidth) : DEFAULT_MIN_COLUMN_WIDTH
	const safeMax = Number.isFinite(maxWidth)
		? Math.max(safeMin, Math.round(maxWidth))
		: Math.max(safeMin, DEFAULT_MAX_COLUMN_WIDTH)

	if (!Number.isFinite(width)) {
		return safeMin
	}

	return Math.min(safeMax, Math.max(safeMin, Math.round(width)))
}

/**
 * Merges persisted unknown column width data into a strongly typed defaults map,
 * keeping only known keys whose values are finite numbers clamped to `[minWidth, maxWidth]`.
 */
export function mergeStoredColumnWidths<K extends string>(
	defaults: Readonly<Record<K, number>>,
	stored: unknown,
	minWidth: number = DEFAULT_MIN_COLUMN_WIDTH,
	maxWidth: number = DEFAULT_MAX_COLUMN_WIDTH
): Record<K, number> {
	const result = { ...defaults } as Record<K, number>

	if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) {
		return result
	}

	const candidate = stored as Record<string, unknown>
	for (const key of Object.keys(defaults) as K[]) {
		const rawValue = candidate[key]
		if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
			result[key] = clampColumnWidth(rawValue, minWidth, maxWidth)
		}
	}

	return result
}

/**
 * Returns `true` when at least one column width differs from the default widths.
 */
export function hasCustomColumnWidths<K extends string>(
	current: Readonly<Record<K, number>>,
	defaults: Readonly<Record<K, number>>
): boolean {
	for (const key of Object.keys(defaults) as K[]) {
		if (current[key] !== defaults[key]) {
			return true
		}
	}
	return false
}
