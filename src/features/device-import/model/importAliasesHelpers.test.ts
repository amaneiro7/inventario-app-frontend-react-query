import { describe, expect, it } from 'vitest'
import type { ImportAliasDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { filterImportAliases } from './importAliasesHelpers'

const sampleAliases: ImportAliasDto[] = [
	{
		id: '1',
		entityType: 'LOCATION',
		sourceValue: 'Torre BNC Finanzas',
		normalizedSource: 'torre bnc finanzas',
		targetId: 'loc-10',
		targetLabel: 'Torre BNC Piso 5'
	},
	{
		id: '2',
		entityType: 'BRAND',
		sourceValue: 'Hewlett Packard',
		normalizedSource: 'hewlett packard',
		targetId: 'brand-20',
		targetLabel: 'HP'
	}
]

describe('importAliasesHelpers', () => {
	it('filters aliases by sourceValue, targetLabel, targetId, or entityType', () => {
		expect(filterImportAliases(sampleAliases, '')).toHaveLength(2)
		expect(filterImportAliases(sampleAliases, 'finanzas')).toHaveLength(1)
		expect(filterImportAliases(sampleAliases, 'HP')).toHaveLength(1)
		expect(filterImportAliases(sampleAliases, 'inexistente')).toHaveLength(0)
	})
})
