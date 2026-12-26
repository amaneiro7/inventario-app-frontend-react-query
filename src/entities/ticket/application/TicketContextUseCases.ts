import type {
	LookupTicketDevicesParams,
	TicketContextDeviceDto,
	TicketContextEmployeeDto,
	TicketContextLocationDto,
	TicketMyAssetsContextDto
} from '../domain/ticket.types'
import type { TicketRepository } from '../domain/repository/TicketRepository'

export class TicketMyAssetsContextGetter {
	constructor(private readonly repository: TicketRepository) {}

	async execute(): Promise<TicketMyAssetsContextDto> {
		return await this.repository.getMyAssetsContext()
	}
}

export class TicketContextDevicesLookup {
	constructor(private readonly repository: TicketRepository) {}

	async execute(params?: LookupTicketDevicesParams): Promise<TicketContextDeviceDto[]> {
		return await this.repository.lookupDevices(params)
	}
}

export class TicketContextEmployeesLookup {
	constructor(private readonly repository: TicketRepository) {}

	async execute(search?: string): Promise<TicketContextEmployeeDto[]> {
		return await this.repository.lookupEmployees(search?.trim() || undefined)
	}
}

export class TicketContextLocationsLookup {
	constructor(private readonly repository: TicketRepository) {}

	async execute(search?: string): Promise<TicketContextLocationDto[]> {
		return await this.repository.lookupLocations(search?.trim() || undefined)
	}
}
