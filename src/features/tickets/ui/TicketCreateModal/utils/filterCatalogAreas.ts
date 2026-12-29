import type { TicketAreaDto } from '@/entities/ticket/domain/ticketCatalog.types'

/**
 * Filtra las áreas, categorías y plantillas del catálogo de tickets según el término de búsqueda.
 */
export function filterCatalogAreas(
	areas: TicketAreaDto[],
	activeAreaId: string,
	catalogSearch: string
): TicketAreaDto[] {
	const query = catalogSearch.trim().toLowerCase()
	if (!query) {
		return areas.filter(area => area.id === activeAreaId)
	}

	return areas
		.map(area => {
			const matchingCategories = (area.categories ?? [])
				.map(category => {
					const matchingTemplates = (category.templates ?? []).filter(tpl =>
						[area.name, category.name, tpl.name, tpl.description]
							.filter(Boolean)
							.some(text => String(text).toLowerCase().includes(query))
					)
					return { ...category, templates: matchingTemplates }
				})
				.filter(cat => (cat.templates?.length ?? 0) > 0)
			return { ...area, categories: matchingCategories }
		})
		.filter(area => (area.categories?.length ?? 0) > 0)
}
