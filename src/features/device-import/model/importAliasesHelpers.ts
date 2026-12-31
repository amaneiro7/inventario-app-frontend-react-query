import type { ImportAliasDto } from '@/entities/deviceImport/domain/deviceImport.types'

export function filterImportAliases(
	aliases: ImportAliasDto[],
	searchTerm: string
): ImportAliasDto[] {
	const query = searchTerm.trim().toLowerCase()
	if (!query) return aliases
	return aliases.filter(alias =>
		[alias.sourceValue, alias.targetLabel, alias.targetId, alias.entityType]
			.filter(Boolean)
			.some(value => String(value).toLowerCase().includes(query))
	)
}
