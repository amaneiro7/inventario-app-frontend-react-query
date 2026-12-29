import type { TicketContextDeviceDto } from "@/entities/ticket/domain/ticket.types";

export function formatContextDeviceLabel(device: TicketContextDeviceDto): string {
	return (
		[
			device.computerName,
			device.serial,
			device.activo ? `Activo: ${device.activo}` : null,
			device.modelName
		]
			.filter(Boolean)
			.join(' · ') || device.id
	)
}