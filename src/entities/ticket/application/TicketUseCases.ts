import type {
	CreateTicketPayload,
	SlaJobRunResultDto,
	TicketDashboardDto,
	TicketDashboardParams,
	TicketDetailDto,
	TicketDto,
	TicketListResponse,
	TicketQueryParams,
	UpdateTicketPayload
} from '../domain/ticket.types'
import type { TicketRepository } from '../domain/repository/TicketRepository'
import { TicketDescription } from '../domain/value-object/TicketDescription'
import { TicketTitle } from '../domain/value-object/TicketTitle'

export class TicketLister {
	constructor(private readonly repository: TicketRepository) {}

	async execute(params?: TicketQueryParams): Promise<TicketListResponse> {
		return await this.repository.list(params)
	}
}

export class TicketGetter {
	constructor(private readonly repository: TicketRepository) {}

	async execute(id: string): Promise<TicketDetailDto> {
		const trimmedId = id?.trim()
		if (!trimmedId) {
			throw new Error('El identificador del ticket es obligatorio.')
		}
		return await this.repository.getById(trimmedId)
	}
}

export class TicketCreator {
	constructor(private readonly repository: TicketRepository) {}

	async execute(payload: CreateTicketPayload): Promise<{ message: string; data: TicketDto }> {
		const templateId = payload.templateId?.trim()
		if (!templateId) {
			throw new Error('Debes seleccionar un tipo de solicitud del catálogo.')
		}
		const title = new TicketTitle(payload.title)
		const description = new TicketDescription(payload.description)

		return await this.repository.create({
			...payload,
			templateId,
			title: title.value,
			description: description.value
		})
	}
}

export class TicketUpdater {
	constructor(private readonly repository: TicketRepository) {}

	async execute(
		id: string,
		payload: UpdateTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		const trimmedId = id?.trim()
		if (!trimmedId) {
			throw new Error('El identificador del ticket es obligatorio.')
		}

		return await this.repository.update(trimmedId, {
			...payload,
			...(payload.title !== undefined ? { title: new TicketTitle(payload.title).value } : {}),
			...(payload.description !== undefined
				? { description: new TicketDescription(payload.description).value }
				: {})
		})
	}
}

export class TicketDashboardGetter {
	constructor(private readonly repository: TicketRepository) {}

	async execute(params?: TicketDashboardParams): Promise<TicketDashboardDto> {
		return await this.repository.getDashboard(params)
	}
}

export class TicketSlaJobRunner {
	constructor(private readonly repository: TicketRepository) {}

	async execute(): Promise<{ message: string; data: SlaJobRunResultDto }> {
		return await this.repository.runSlaCheck()
	}
}
