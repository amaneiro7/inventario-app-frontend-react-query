export const IMPORT_EXCEL_MAX_SIZE_BYTES = 15 * 1024 * 1024

export function validateImportExcelFile(file: File | null): string | null {
	if (!file) {
		return 'Debes seleccionar un archivo Excel (.xlsx).'
	}
	if (!file.name.toLowerCase().endsWith('.xlsx')) {
		return 'Solo se admiten archivos con extensión .xlsx.'
	}
	if (file.size === 0) {
		return 'El archivo seleccionado está vacío.'
	}
	if (file.size > IMPORT_EXCEL_MAX_SIZE_BYTES) {
		return 'El archivo supera el tamaño máximo permitido de 15 MB.'
	}
	return null
}

export function assertValidImportExcelFile(file: File | null): asserts file is File {
	const error = validateImportExcelFile(file)
	if (error) {
		throw new Error(error)
	}
}
