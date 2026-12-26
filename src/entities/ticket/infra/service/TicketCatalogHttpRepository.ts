import { fetching } from '@/shared/api/api'
import { TICKET_CATALOG_URL } from '../../domain/entity/baseUrl'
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
} from '../../domain/ticketCatalog.types'
import type { TicketCatalogRepository } from '../../domain/repository/TicketCatalogRepository'

function extractData<T>(raw: T | { data: T }): T {
	if (raw && typeof raw === 'object' && 'data' in raw && raw.data !== undefined) {
		return raw.data
	}
	return raw as T
}

export class TicketCatalogHttpRepository implements TicketCatalogRepository {
	async getPortalCatalog(): Promise<TicketCatalogPortalResponse> {
		const raw = await fetching<
			| TicketCatalogPortalResponse
			| TicketAreaDto[]
			| { data: TicketCatalogPortalResponse | TicketAreaDto[] }
		>({
			method: 'GET',
			url: `${TICKET_CATALOG_URL}/portal`
		})
		const unwrapped = extractData(raw)
		if (Array.isArray(unwrapped)) {
			return { areas: unwrapped }
		}
		return {
			areas: Array.isArray(unwrapped?.areas) ? unwrapped.areas : []
		}
	}

	async getFullCatalog(): Promise<TicketCatalogFullResponse> {
		const raw = await fetching<
			TicketCatalogFullResponse | { data: TicketCatalogFullResponse }
		>({
			method: 'GET',
			url: TICKET_CATALOG_URL
		})
		const unwrapped = extractData(raw)
		return {
			areas: Array.isArray(unwrapped?.areas) ? unwrapped.areas : [],
			routingRules: Array.isArray(unwrapped?.routingRules) ? unwrapped.routingRules : []
		}
	}

	async createArea(
		payload: CreateTicketAreaPayload
	): Promise<{ message: string; data: TicketAreaDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKET_CATALOG_URL}/areas`,
			data: payload
		})
	}

	async updateArea(
		id: string,
		payload: UpdateTicketAreaPayload
	): Promise<{ message: string; data: TicketAreaDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${TICKET_CATALOG_URL}/areas/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async deleteArea(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${TICKET_CATALOG_URL}/areas/${encodeURIComponent(id)}`
		})
	}

	async createCategory(
		payload: CreateTicketCategoryPayload
	): Promise<{ message: string; data: TicketCategoryDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKET_CATALOG_URL}/categories`,
			data: payload
		})
	}

	async updateCategory(
		id: string,
		payload: UpdateTicketCategoryPayload
	): Promise<{ message: string; data: TicketCategoryDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${TICKET_CATALOG_URL}/categories/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async deleteCategory(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${TICKET_CATALOG_URL}/categories/${encodeURIComponent(id)}`
		})
	}

	async createTemplate(
		payload: CreateTicketTemplatePayload
	): Promise<{ message: string; data: TicketTemplateDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKET_CATALOG_URL}/templates`,
			data: payload
		})
	}

	async updateTemplate(
		id: string,
		payload: UpdateTicketTemplatePayload
	): Promise<{ message: string; data: TicketTemplateDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${TICKET_CATALOG_URL}/templates/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async deleteTemplate(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${TICKET_CATALOG_URL}/templates/${encodeURIComponent(id)}`
		})
	}

	async listRoutingRules(): Promise<TicketRoutingRuleDto[]> {
		const raw = await fetching<TicketRoutingRuleDto[] | { data?: TicketRoutingRuleDto[] }>({
			method: 'GET',
			url: `${TICKET_CATALOG_URL}/routing-rules`
		})
		if (Array.isArray(raw)) {
			return raw
		}
		return Array.isArray(raw?.data) ? raw.data : []
	}

	async createRoutingRule(
		payload: CreateTicketRoutingRulePayload
	): Promise<{ message: string; data: TicketRoutingRuleDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKET_CATALOG_URL}/routing-rules`,
			data: payload
		})
	}

	async updateRoutingRule(
		id: string,
		payload: UpdateTicketRoutingRulePayload
	): Promise<{ message: string; data: TicketRoutingRuleDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${TICKET_CATALOG_URL}/routing-rules/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async deleteRoutingRule(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${TICKET_CATALOG_URL}/routing-rules/${encodeURIComponent(id)}`
		})
	}

	async previewRouting(
		payload: TicketRoutingPreviewPayload
	): Promise<TicketRoutingPreviewResultDto> {
		const raw = await fetching<
			TicketRoutingPreviewResultDto | { data: TicketRoutingPreviewResultDto }
		>({
			method: 'POST',
			url: `${TICKET_CATALOG_URL}/routing-rules/preview`,
			data: payload
		})
		return extractData(raw)
	}
}
