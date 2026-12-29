import { useMemo, useState } from 'react'
import { useQueries } from '@tanstack/react-query'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { KnownErrorGetter } from '@/entities/knowledgeBase/application/KnownErrorUseCases'
import { ManualGetter } from '@/entities/knowledgeBase/application/ManualUseCases'
import type { ManualDto } from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import { KnownErrorHttpRepository } from '@/entities/knowledgeBase/infra/service/KnownErrorHttpRepository'
import { ManualHttpRepository } from '@/entities/knowledgeBase/infra/service/ManualHttpRepository'
import { useDownloadManualPdfMutation } from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import { PERMISSIONS } from '@/shared/config/permissions'

interface UseTicketKnowledgeSuggestionsParams {
	suggestedManualIds: string[]
	suggestedKnownErrorIds: string[]
}

/**
 * Carga en paralelo los manuales y errores conocidos sugeridos para una plantilla,
 * gestiona su estado de expansión y la descarga de PDFs.
 */
export const useTicketKnowledgeSuggestions = ({
	suggestedManualIds,
	suggestedKnownErrorIds
}: UseTicketKnowledgeSuggestionsParams) => {
	const { hasPermission } = usePermissionCheck()
	const canReadManuals = hasPermission(PERMISSIONS.MANUALS.READ)
	const canDownloadManuals = hasPermission(PERMISSIONS.MANUALS.DOWNLOAD)
	const canReadKnownErrors = hasPermission(PERMISSIONS.KNOWN_ERRORS.READ)
	const downloadPdf = useDownloadManualPdfMutation()

	const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({})

	const manualGetter = useMemo(() => new ManualGetter(new ManualHttpRepository()), [])
	const knownErrorGetter = useMemo(
		() => new KnownErrorGetter(new KnownErrorHttpRepository()),
		[]
	)

	const manualQueries = useQueries({
		queries: suggestedManualIds.map(id => ({
			queryKey: ['manual', id] as const,
			queryFn: () => manualGetter.execute(id),
			enabled: canReadManuals && Boolean(id),
			retry: false,
			staleTime: 1000 * 60 * 5
		}))
	})

	const knownErrorQueries = useQueries({
		queries: suggestedKnownErrorIds.map(id => ({
			queryKey: ['known-error', id] as const,
			queryFn: () => knownErrorGetter.execute(id),
			enabled: canReadKnownErrors && Boolean(id),
			retry: false,
			staleTime: 1000 * 60 * 5
		}))
	})

	const loadedManuals = manualQueries.flatMap(q => (q.data ? [q.data] : []))
	const loadedErrors = knownErrorQueries.flatMap(q => (q.data ? [q.data] : []))
	const isLoadingAny =
		manualQueries.some(q => q.isLoading) || knownErrorQueries.some(q => q.isLoading)

	const toggleExpand = (key: string) => {
		setExpandedIds(prev => ({ ...prev, [key]: !prev[key] }))
	}

	const handleDownloadManual = (manual: ManualDto) => {
		downloadPdf.mutate({
			id: manual.id,
			fallbackName: manual.fileName || manual.title
		})
	}

	return {
		loadedManuals,
		loadedErrors,
		isLoadingAny,
		canDownloadManuals,
		isDownloadingPdf: downloadPdf.isPending,
		expandedIds,
		toggleExpand,
		handleDownloadManual
	}
}
