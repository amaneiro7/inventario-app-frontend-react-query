import type { TicketRoutingRuleDto } from '@/entities/ticket/domain/ticketCatalog.types'

/**
 * Describe el objetivo de catálogo al que aplica una regla de enrutamiento
 * (plantilla, categoría o área) priorizando el nivel más específico.
 */
export const describeRoutingTarget = (rule: TicketRoutingRuleDto): string => {
	if (rule.template?.name || rule.templateId) {
		return `Plantilla: ${rule.template?.name ?? rule.templateId}`
	}
	if (rule.category?.name || rule.categoryId) {
		return `Categoría: ${rule.category?.name ?? rule.categoryId}`
	}
	if (rule.area?.name || rule.areaId) {
		return `Área: ${rule.area?.name ?? rule.areaId}`
	}
	return 'Sin alcance'
}

/**
 * Formatea el alcance geográfico (ubicación, ciudad, estado, región) de la regla.
 */
export const describeRoutingScope = (rule: TicketRoutingRuleDto): string => {
	const parts = [
		rule.location?.name ? `Ubicación: ${rule.location.name}` : null,
		rule.city?.name ? `Ciudad: ${rule.city.name}` : null,
		rule.state?.name ? `Estado: ${rule.state.name}` : null,
		rule.region?.name ? `Región: ${rule.region.name}` : null
	].filter(Boolean)
	return parts.length > 0 ? parts.join(' · ') : 'Por defecto'
}
