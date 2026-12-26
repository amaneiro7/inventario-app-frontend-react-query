import type {
	AddTicketCommentPayload,
	TicketAttachmentDto,
	TicketChecklistItemDto,
	TicketCommentDto,
	ToggleTicketChecklistPayload
} from '../domain/ticket.types'
import type { TicketRepository } from '../domain/repository/TicketRepository'
import { assertValidTicketAttachmentFile } from '../domain/value-object/TicketAttachmentFile'

export class TicketCommentAdder {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		ticketId: string,
		payload: AddTicketCommentPayload
	): Promise<{ message: string; data: TicketCommentDto }> {
		const id = ticketId?.trim()
		if (!id) {
			throw new Error('El identificador del ticket es obligatorio.')
		}
		const body = payload.body?.trim()
		if (!body) {
			throw new Error('El comentario no puede estar vacío.')
		}
		return await this.repository.addComment(id, {
			body,
			isInternal: Boolean(payload.isInternal)
		})
	}
}

export class TicketAttachmentUploader {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		ticketId: string,
		file: File,
		commentId?: string
	): Promise<{ message: string; data: TicketAttachmentDto }> {
		const id = ticketId?.trim()
		if (!id) {
			throw new Error('El identificador del ticket es obligatorio.')
		}
		assertValidTicketAttachmentFile(file)
		return await this.repository.uploadAttachment(id, file, commentId)
	}
}

export class TicketAttachmentDownloader {
	constructor(private readonly repository: TicketRepository) {}

	async execute(ticketId: string, attachmentId: string, fallbackName?: string): Promise<void> {
		const tId = ticketId?.trim()
		const aId = attachmentId?.trim()
		if (!tId || !aId) {
			throw new Error('Los identificadores del ticket y adjunto son obligatorios.')
		}
		await this.repository.downloadAttachment(tId, aId, fallbackName)
	}
}

export class TicketChecklistToggler {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		ticketId: string,
		itemId: string,
		payload: ToggleTicketChecklistPayload
	): Promise<{ message: string; data: TicketChecklistItemDto }> {
		const tId = ticketId?.trim()
		const iId = itemId?.trim()
		if (!tId || !iId) {
			throw new Error('Los identificadores del ticket y checklist son obligatorios.')
		}
		return await this.repository.toggleChecklistItem(tId, iId, payload)
	}
}
