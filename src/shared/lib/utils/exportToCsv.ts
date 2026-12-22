const FORMULA_PREFIX_REGEX = /^[=+@\t\r]/

export interface CsvColumn<T> {
	header: string
	getValue: (row: T) => unknown
}

/**
 * Escapes a CSV cell according to RFC-4180, normalizes line breaks into spaces,
 * and neutralizes spreadsheet formula injection prefixes.
 */
export function escapeCsvCell(value: unknown): string {
	if (value === null || value === undefined) {
		return ''
	}

	const raw = String(value)
	const neutralized = FORMULA_PREFIX_REGEX.test(raw) ? `'${raw}` : raw
	const singleLine = neutralized.replace(/\r?\n|\r/g, ' ')

	if (/[",]/.test(singleLine)) {
		return `"${singleLine.replaceAll('"', '""')}"`
	}

	return singleLine
}

/**
 * Builds a UTF-8 BOM CSV string from arbitrary row records and column accessors.
 */
export function buildCsvFromRows<T>(
	rows: readonly T[],
	columns: readonly CsvColumn<T>[]
): string {
	const headerLine = columns.map(col => escapeCsvCell(col.header)).join(',')
	const bodyLines = rows.map(row => columns.map(col => escapeCsvCell(col.getValue(row))).join(','))
	return `\uFEFF${[headerLine, ...bodyLines].join('\r\n')}`
}

/**
 * Triggers a browser CSV download for arbitrary rows using UTF-8 BOM encoding.
 */
export function downloadRowsAsCsv<T>({
	rows,
	columns,
	filenamePrefix
}: {
	rows: readonly T[]
	columns: readonly CsvColumn<T>[]
	filenamePrefix: string
}): void {
	if (rows.length === 0 || columns.length === 0) return

	const csvContent = buildCsvFromRows(rows, columns)
	const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
	const url = URL.createObjectURL(blob)
	const dateStamp = new Date().toISOString().slice(0, 10)

	const link = document.createElement('a')
	link.href = url
	link.setAttribute('download', `${filenamePrefix}-${dateStamp}.csv`)
	document.body.appendChild(link)
	link.click()
	document.body.removeChild(link)
	URL.revokeObjectURL(url)
}
