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
} from '../ticketCatalog.types'

export abstract class TicketCatalogRepository {
	abstract getPortalCatalog(): Promise<TicketCatalogPortalResponse>
	abstract getFullCatalog(): Promise<TicketCatalogFullResponse>

	abstract createArea(
		payload: CreateTicketAreaPayload
	): Promise<{ message: string; data: TicketAreaDto }>
	abstract updateArea(
		id: string,
		payload: UpdateTicketAreaPayload
	): Promise<{ message: string; data: TicketAreaDto }>
	abstract deleteArea(id: string): Promise<{ message: string }>

	abstract createCategory(
		payload: CreateTicketCategoryPayload
	): Promise<{ message: string; data: TicketCategoryDto }>
	abstract updateCategory(
		id: string,
		payload: UpdateTicketCategoryPayload
	): Promise<{ message: string; data: TicketCategoryDto }>
	abstract deleteCategory(id: string): Promise<{ message: string }>

	abstract createTemplate(
		payload: CreateTicketTemplatePayload
	): Promise<{ message: string; data: TicketTemplateDto }>
	abstract updateTemplate(
		id: string,
		payload: UpdateTicketTemplatePayload
	): Promise<{ message: string; data: TicketTemplateDto }>
	abstract deleteTemplate(id: string): Promise<{ message: string }>

	abstract listRoutingRules(): Promise<TicketRoutingRuleDto[]>
	abstract createRoutingRule(
		payload: CreateTicketRoutingRulePayload
	): Promise<{ message: string; data: TicketRoutingRuleDto }>
	abstract updateRoutingRule(
		id: string,
		payload: UpdateTicketRoutingRulePayload
	): Promise<{ message: string; data: TicketRoutingRuleDto }>
	abstract deleteRoutingRule(id: string): Promise<{ message: string }>
	abstract previewRouting(
		payload: TicketRoutingPreviewPayload
	): Promise<TicketRoutingPreviewResultDto>
}
