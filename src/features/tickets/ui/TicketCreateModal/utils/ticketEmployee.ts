import { hasContactEntries } from './hasContactEntries'
import type { TicketContextEmployeeDto } from '@/entities/ticket/domain/ticket.types'

type EmployeeContextInput = Partial<
	Omit<TicketContextEmployeeDto, 'employeeCode'> & {
		employeeCode?: string | number | null
		location?: { name?: string | null } | null
	}
>

export function mergeEmployeeContext(
	primary: EmployeeContextInput | null | undefined,
	fallback: EmployeeContextInput | null | undefined,
	fallbackId = ''
): TicketContextEmployeeDto | null {
	const id = primary?.id ?? fallback?.id ?? fallbackId
	if (!id && !primary && !fallback) return null

	const rawEmployeeCode = primary?.employeeCode ?? fallback?.employeeCode

	return {
		id,
		userName: primary?.userName ?? fallback?.userName ?? null,
		name: primary?.name ?? fallback?.name ?? null,
		lastName: primary?.lastName ?? fallback?.lastName ?? null,
		email: primary?.email ?? fallback?.email ?? null,
		employeeCode: rawEmployeeCode != null ? String(rawEmployeeCode) : null,
		locationId: primary?.locationId ?? fallback?.locationId ?? null,
		locationName: primary?.locationName ?? fallback?.location?.name ?? null,
		extension: hasContactEntries(primary?.extension)
			? primary?.extension
			: (fallback?.extension ?? null),
		phone: hasContactEntries(primary?.phone) ? primary?.phone : (fallback?.phone ?? null),
		contactPhone: primary?.contactPhone ?? null
	}
}
