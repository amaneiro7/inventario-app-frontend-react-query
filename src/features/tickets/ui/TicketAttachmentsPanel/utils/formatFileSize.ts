/**
 * Formatea un tamaño de archivo en bytes a una cadena legible (B, KB o MB).
 */
export const formatFileSize = (bytes?: number | null): string => {
	if (!bytes) return ''
	if (bytes < 1024) return `${bytes} B`
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
