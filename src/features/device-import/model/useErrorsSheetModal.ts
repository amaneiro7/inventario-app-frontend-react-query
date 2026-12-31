import { useMemo } from 'react'
import type { ImportErrorsSheetDto } from '@/entities/deviceImport/domain/deviceImport.types'

export function sortErrorsSheetTypes(
	byErrorType?: Record<string, number> | null
): Array<[string, number]> {
	if (!byErrorType) return []
	return Object.entries(byErrorType).sort((a, b) => b[1] - a[1])
}

export function useErrorsSheetModal(errorsSheet: ImportErrorsSheetDto | null) {
	const sortedErrorTypes = useMemo(
		() => sortErrorsSheetTypes(errorsSheet?.byErrorType),
		[errorsSheet?.byErrorType]
	)

	const sampleRows = useMemo(() => errorsSheet?.sample ?? [], [errorsSheet?.sample])

	return {
		sortedErrorTypes,
		sampleRows,
		hasDistribution: sortedErrorTypes.length > 0,
		hasSample: sampleRows.length > 0
	}
}
