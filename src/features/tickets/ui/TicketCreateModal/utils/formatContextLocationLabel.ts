import type { TicketContextLocationDto } from "@/entities/ticket/domain/ticket.types";

export function formatContextLocationLabel(location: TicketContextLocationDto): string {
	const extra = [location.siteName, location.cityName, location.stateName]
		.filter(Boolean)
		.join(', ')
	return extra ? `${location.name} (${extra})` : location.name
}