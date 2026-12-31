import { useCallback, useMemo, useState } from 'react'
import {
	buildDependencyKey,
	type ImportUnresolvedDependencyDto,
	type InlineImportAlias
} from '@/entities/deviceImport/domain/deviceImport.types'

interface UseResolveDependenciesStepProps {
	dependencies: ImportUnresolvedDependencyDto[]
	resolvedMap: Record<string, InlineImportAlias>
	isPreviewLoading: boolean
	isSavingAliases: boolean
}

export function useResolveDependenciesStep({
	dependencies,
	resolvedMap,
	isPreviewLoading,
	isSavingAliases
}: UseResolveDependenciesStepProps) {
	const [manualOpenKeys, setManualOpenKeys] = useState<Record<string, boolean>>({})

	const resolvedCount = useMemo(
		() =>
			dependencies.reduce((acc, dep) => {
				const key = buildDependencyKey(
					dep.entityType,
					dep.normalizedSource,
					dep.sourceValue
				)
				return resolvedMap[key]?.targetId ? acc + 1 : acc
			}, 0),
		[dependencies, resolvedMap]
	)

	const isBusy = isPreviewLoading || isSavingAliases

	const toggleManual = useCallback((key: string) => {
		setManualOpenKeys(prev => ({ ...prev, [key]: !prev[key] }))
	}, [])

	return {
		manualOpenKeys,
		resolvedCount,
		isBusy,
		toggleManual
	}
}
