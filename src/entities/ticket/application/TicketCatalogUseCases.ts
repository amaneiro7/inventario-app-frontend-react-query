import type {
	CreateTicketAreaPayload,
	CreateTicketCategoryPayload,
	CreateTicketRoutingRulePayload,
	CreateTicketTemplatePayload,
	TicketAreaDto,
	TicketCatalogFullResponse,
	TicketCatalogPortalResponse,
	TicketCategoryDto,
	TicketRoutingPreviewPayload,
	TicketRoutingPreviewResultDto,
	TicketRoutingRuleDto,
	TicketTemplateDto,
	UpdateTicketAreaPayload,
	UpdateTicketCategoryPayload,
	UpdateTicketRoutingRulePayload,
	UpdateTicketTemplatePayload
} from '../domain/ticketCatalog.types'
import type { TicketCatalogRepository } from '../domain/repository/TicketCatalogRepository'

function requireNonEmpty(value: string | undefined, message: string): string {
	const trimmed = value?.trim() ?? ''
	if (!trimmed) {
		throw new Error(message)
	}
	return trimmed
}

export class TicketCatalogPortalGetter {
	constructor(private readonly repository: TicketCatalogRepository) {}

	async execute(): Promise<TicketCatalogPortalResponse> {
		return await this.repository.getPortalCatalog()
	}
}

export class TicketCatalogFullGetter {
	constructor(private readonly repository: TicketCatalogRepository) {}

	async execute(): Promise<TicketCatalogFullResponse> {
		return await this.repository.getFullCatalog()
	}
}

export class TicketAreaManager {
	constructor(private readonly repository: TicketCatalogRepository) {}

	async create(
		payload: CreateTicketAreaPayload
	): Promise<{ message: string; data: TicketAreaDto }> {
		return await this.repository.createArea({
			...payload,
			code: requireNonEmpty(payload.code, 'El código del área es obligatorio.').toUpperCase(),
			name: requireNonEmpty(payload.name, 'El nombre del área es obligatorio.')
		})
	}

	async update(
		id: string,
		payload: UpdateTicketAreaPayload
	): Promise<{ message: string; data: TicketAreaDto }> {
		const areaId = requireNonEmpty(id, 'El identificador del área es obligatorio.')
		return await this.repository.updateArea(areaId, {
			...payload,
			...(payload.code !== undefined
				? {
						code: requireNonEmpty(
							payload.code,
							'El código del área es obligatorio.'
						).toUpperCase()
					}
				: {}),
			...(payload.name !== undefined
				? { name: requireNonEmpty(payload.name, 'El nombre del área es obligatorio.') }
				: {})
		})
	}

	async remove(id: string): Promise<{ message: string }> {
		const areaId = requireNonEmpty(id, 'El identificador del área es obligatorio.')
		return await this.repository.deleteArea(areaId)
	}
}

export class TicketCategoryManager {
	constructor(private readonly repository: TicketCatalogRepository) {}

	async create(
		payload: CreateTicketCategoryPayload
	): Promise<{ message: string; data: TicketCategoryDto }> {
		return await this.repository.createCategory({
			...payload,
			areaId: requireNonEmpty(payload.areaId, 'Debes seleccionar un área.'),
			name: requireNonEmpty(payload.name, 'El nombre de la categoría es obligatorio.')
		})
	}

	async update(
		id: string,
		payload: UpdateTicketCategoryPayload
	): Promise<{ message: string; data: TicketCategoryDto }> {
		const categoryId = requireNonEmpty(id, 'El identificador de la categoría es obligatorio.')
		return await this.repository.updateCategory(categoryId, {
			...payload,
			...(payload.name !== undefined
				? {
						name: requireNonEmpty(
							payload.name,
							'El nombre de la categoría es obligatorio.'
						)
					}
				: {})
		})
	}

	async remove(id: string): Promise<{ message: string }> {
		const categoryId = requireNonEmpty(id, 'El identificador de la categoría es obligatorio.')
		return await this.repository.deleteCategory(categoryId)
	}
}

export class TicketTemplateManager {
	constructor(private readonly repository: TicketCatalogRepository) {}

	async create(
		payload: CreateTicketTemplatePayload
	): Promise<{ message: string; data: TicketTemplateDto }> {
		return await this.repository.createTemplate({
			...payload,
			categoryId: requireNonEmpty(payload.categoryId, 'Debes seleccionar una categoría.'),
			name: requireNonEmpty(payload.name, 'El nombre de la plantilla es obligatorio.')
		})
	}

	async update(
		id: string,
		payload: UpdateTicketTemplatePayload
	): Promise<{ message: string; data: TicketTemplateDto }> {
		const templateId = requireNonEmpty(id, 'El identificador de la plantilla es obligatorio.')
		return await this.repository.updateTemplate(templateId, {
			...payload,
			...(payload.name !== undefined
				? {
						name: requireNonEmpty(
							payload.name,
							'El nombre de la plantilla es obligatorio.'
						)
					}
				: {})
		})
	}

	async remove(id: string): Promise<{ message: string }> {
		const templateId = requireNonEmpty(id, 'El identificador de la plantilla es obligatorio.')
		return await this.repository.deleteTemplate(templateId)
	}
}

export class TicketRoutingRuleManager {
	constructor(private readonly repository: TicketCatalogRepository) {}

	async list(): Promise<TicketRoutingRuleDto[]> {
		return await this.repository.listRoutingRules()
	}

	async create(
		payload: CreateTicketRoutingRulePayload
	): Promise<{ message: string; data: TicketRoutingRuleDto }> {
		const hasScope = Boolean(
			payload.areaId?.trim() || payload.categoryId?.trim() || payload.templateId?.trim()
		)
		if (!hasScope) {
			throw new Error('Debes seleccionar al menos un área, categoría o plantilla.')
		}
		return await this.repository.createRoutingRule({
			...payload,
			areaId: payload.areaId?.trim() || null,
			categoryId: payload.categoryId?.trim() || null,
			templateId: payload.templateId?.trim() || null,
			targetUnidadId: requireNonEmpty(
				payload.targetUnidadId,
				'Debes seleccionar una unidad destino.'
			)
		})
	}

	async update(
		id: string,
		payload: UpdateTicketRoutingRulePayload
	): Promise<{ message: string; data: TicketRoutingRuleDto }> {
		const ruleId = requireNonEmpty(id, 'El identificador de la regla es obligatorio.')
		return await this.repository.updateRoutingRule(ruleId, payload)
	}

	async remove(id: string): Promise<{ message: string }> {
		const ruleId = requireNonEmpty(id, 'El identificador de la regla es obligatorio.')
		return await this.repository.deleteRoutingRule(ruleId)
	}

	async preview(payload: TicketRoutingPreviewPayload): Promise<TicketRoutingPreviewResultDto> {
		return await this.repository.previewRouting({
			templateId: requireNonEmpty(payload.templateId, 'Debes seleccionar una plantilla.'),
			locationId: payload.locationId || undefined
		})
	}
}
