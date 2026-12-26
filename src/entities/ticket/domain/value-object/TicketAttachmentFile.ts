export const TICKET_ATTACHMENT_MAX_SIZE_BYTES = 10 * 1024 * 1024

export const TICKET_ATTACHMENT_ALLOWED_EXTENSIONS = [
	'.jpg',
	'.jpeg',
	'.png',
	'.webp',
	'.pdf'
] as const

export const TICKET_ATTACHMENT_ALLOWED_MIMES = [
	'image/jpeg',
	'image/png',
	'image/webp',
	'application/pdf'
] as const

export function validateTicketAttachmentFile(file: File | null): string | null {
	if (!file) {
		return 'Debes seleccionar un archivo para adjuntar.'
	}
	const lowerName = file.name.toLowerCase()
	const hasValidExtension = TICKET_ATTACHMENT_ALLOWED_EXTENSIONS.some(ext =>
		lowerName.endsWith(ext)
	)
	if (!hasValidExtension) {
		return 'Solo se permiten archivos JPG, PNG, WebP o PDF.'
	}
	if (file.type && !TICKET_ATTACHMENT_ALLOWED_MIMES.includes(file.type as never)) {
		return 'Tipo de archivo no permitido. Usa JPG, PNG, WebP o PDF.'
	}
	if (file.size === 0) {
		return 'El archivo seleccionado está vacío.'
	}
	if (file.size > TICKET_ATTACHMENT_MAX_SIZE_BYTES) {
		return 'El archivo adjunto supera el tamaño máximo permitido de 10 MB.'
	}
	return null
}

export function assertValidTicketAttachmentFile(file: File | null): asserts file is File {
	const error = validateTicketAttachmentFile(file)
	if (error) {
		throw new Error(error)
	}
}
