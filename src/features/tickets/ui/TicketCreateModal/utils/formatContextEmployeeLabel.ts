import type { TicketContextEmployeeDto } from "@/entities/ticket/domain/ticket.types";

export function formatContextEmployeeLabel(employee: TicketContextEmployeeDto): string {
	const fullName = `${employee.name ?? ''} ${employee.lastName ?? ''}`.trim()
	const identifier = employee.userName || employee.employeeCode || employee.email || ''
	return [fullName, identifier ? `(${identifier})` : null].filter(Boolean).join(' ') || employee.id
}
