import type {
	ApprovalDecisionPayload,
	AssignTicketPayload,
	CancelAndCloneTicketPayload,
	CancelAndCloneTicketResultDto,
	CancelTicketPayload,
	PauseTicketPayload,
	RedirectTicketPayload,
	ReopenTicketPayload,
	ResolveTicketPayload,
	SubmitCsatPayload,
	TicketDto,
	VersionedTicketPayload
} from '../domain/ticket.types'
import type { TicketRepository } from '../domain/repository/TicketRepository'
import { assertValidTicketCsatRating } from '../domain/value-object/TicketCsatRating'

function requireTicketId(id: string): string {
	const trimmed = id?.trim()
	if (!trimmed) {
		throw new Error('El identificador del ticket es obligatorio.')
	}
	return trimmed
}

function requireText(value: string | undefined, message: string): string {
	const trimmed = value?.trim() ?? ''
	if (!trimmed) {
		throw new Error(message)
	}
	return trimmed
}

export class TicketClaimer {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload?: VersionedTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.claim(requireTicketId(id), payload)
	}
}

export class TicketAssigner {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload: AssignTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.assign(requireTicketId(id), payload)
	}
}

export class TicketPauser {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload?: PauseTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.pause(requireTicketId(id), payload)
	}
}

export class TicketResumer {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload?: VersionedTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.resume(requireTicketId(id), payload)
	}
}

export class TicketRedirector {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload: RedirectTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.redirect(requireTicketId(id), {
			...payload,
			templateId: requireText(payload.templateId, 'Debes seleccionar la plantilla destino.'),
			reason: requireText(payload.reason, 'Debes indicar el motivo de la redirección.')
		})
	}
}

export class TicketCancelAndCloner {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload: CancelAndCloneTicketPayload
	): Promise<{ message: string; data: CancelAndCloneTicketResultDto }> {
		return await this.repository.cancelAndClone(requireTicketId(id), {
			...payload,
			templateId: requireText(payload.templateId, 'Debes seleccionar la plantilla destino.'),
			reason: requireText(payload.reason, 'Debes indicar el motivo para anular y clonar.')
		})
	}
}

export class TicketResolver {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload: ResolveTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.resolve(requireTicketId(id), {
			...payload,
			resolutionSummary: requireText(
				payload.resolutionSummary,
				'Debes escribir el resumen de resolución.'
			)
		})
	}
}

export class TicketReopener {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload?: ReopenTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.reopen(requireTicketId(id), payload)
	}
}

export class TicketCloser {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload?: VersionedTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.close(requireTicketId(id), payload)
	}
}

export class TicketCanceller {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload: CancelTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.cancel(requireTicketId(id), {
			...payload,
			reason: requireText(payload.reason, 'Debes indicar el motivo de cancelación.')
		})
	}
}

export class TicketApprover {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload?: ApprovalDecisionPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.approve(requireTicketId(id), payload)
	}
}

export class TicketRejector {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload?: ApprovalDecisionPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await this.repository.reject(requireTicketId(id), payload)
	}
}

export class TicketCsatSubmitter {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload: SubmitCsatPayload
	): Promise<{ message: string; data: TicketDto }> {
		assertValidTicketCsatRating(payload.rating)
		return await this.repository.submitCsat(requireTicketId(id), {
			rating: payload.rating,
			...(payload.comment?.trim() ? { comment: payload.comment.trim() } : {})
		})
	}
}
