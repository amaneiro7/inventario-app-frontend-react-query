import { type KnowledgeBaseQueryParams } from '../../domain/knowledgeBase.types'

export function buildKnowledgeBaseQueryString(params: KnowledgeBaseQueryParams): string {
	const searchParams = new URLSearchParams()
	if (params.pageNumber !== undefined) searchParams.set('pageNumber', String(params.pageNumber))
	if (params.pageSize !== undefined) searchParams.set('pageSize', String(params.pageSize))
	if (params.search?.trim()) {
		searchParams.set('search', params.search.trim())
		searchParams.set('title', params.search.trim())
	}
	if (params.manualType) searchParams.set('manualType', params.manualType)
	if (params.format) searchParams.set('format', params.format)
	if (params.status) searchParams.set('status', params.status)
	if (params.severity) searchParams.set('severity', params.severity)
	const qs = searchParams.toString()
	return qs ? `?${qs}` : ''
}
