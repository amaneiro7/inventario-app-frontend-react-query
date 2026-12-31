import type {
	ImportPreviewItemDto,
	ImportRowAction
} from '@/entities/deviceImport/domain/deviceImport.types'

export type ActionFilter = 'ALL' | ImportRowAction

export function isRowApplicable(item: ImportPreviewItemDto): boolean {
	return item.action === 'CREATE' || item.action === 'UPDATE'
}

export function filterPreviewItems(
	items: ImportPreviewItemDto[],
	actionFilter: ActionFilter,
	searchTerm: string
): ImportPreviewItemDto[] {
	const query = searchTerm.trim().toLowerCase()
	return items.filter(item => {
		if (actionFilter !== 'ALL' && item.action !== actionFilter) {
			return false
		}
		if (!query) return true
		return [
			String(item.rowNumber),
			item.serial,
			item.computerName,
			item.ipAddress,
			item.ubicacion,
			item.usuario
		]
			.filter(Boolean)
			.some(field => String(field).toLowerCase().includes(query))
	})
}
