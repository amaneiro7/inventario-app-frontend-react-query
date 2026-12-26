import { useMemo } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import {
	TicketAreaManager,
	TicketCatalogFullGetter,
	TicketCatalogPortalGetter,
	TicketCategoryManager,
	TicketRoutingRuleManager,
	TicketTemplateManager
} from '../application/TicketCatalogUseCases'
import type {
	CreateTicketAreaPayload,
	CreateTicketCategoryPayload,
	CreateTicketRoutingRulePayload,
	CreateTicketTemplatePayload,
	TicketRoutingPreviewPayload,
	UpdateTicketAreaPayload,
	UpdateTicketCategoryPayload,
	UpdateTicketRoutingRulePayload,
	UpdateTicketTemplatePayload
} from '../domain/ticketCatalog.types'
import { TicketCatalogHttpRepository } from './service/TicketCatalogHttpRepository'

export const TICKET_CATALOG_QUERY_KEYS = {
	all: ['ticket-catalog'] as const,
	portal: ['ticket-catalog', 'portal'] as const,
	full: ['ticket-catalog', 'full'] as const,
	routingRules: ['ticket-catalog', 'routing-rules'] as const
}

function useCatalogNotify() {
	const events = useAuthStore(state => state.events)
	return useMemo(
		() => ({
			success: (message: string) => events.notify({ type: 'success', message }),
			error: (error: unknown) => {
				if (error instanceof ConflictError) {
					queryClient.invalidateQueries({ queryKey: TICKET_CATALOG_QUERY_KEYS.all })
				}
				const message =
					error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
				events.notify({ type: 'error', message })
			}
		}),
		[events]
	)
}

function invalidateCatalog() {
	queryClient.invalidateQueries({ queryKey: TICKET_CATALOG_QUERY_KEYS.all })
}

export function useTicketPortalCatalog(enabled = true) {
	const getter = useMemo(
		() => new TicketCatalogPortalGetter(new TicketCatalogHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: TICKET_CATALOG_QUERY_KEYS.portal,
		queryFn: () => getter.execute(),
		enabled,
		staleTime: 1000 * 60 * 5
	})
}

export function useTicketFullCatalog(enabled = true) {
	const getter = useMemo(() => new TicketCatalogFullGetter(new TicketCatalogHttpRepository()), [])
	return useQuery({
		queryKey: TICKET_CATALOG_QUERY_KEYS.full,
		queryFn: () => getter.execute(),
		enabled
	})
}

export function useTicketRoutingRules(enabled = true) {
	const manager = useMemo(
		() => new TicketRoutingRuleManager(new TicketCatalogHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: TICKET_CATALOG_QUERY_KEYS.routingRules,
		queryFn: () => manager.list(),
		enabled
	})
}

export function usePreviewTicketRouting() {
	const notify = useCatalogNotify()
	const manager = useMemo(
		() => new TicketRoutingRuleManager(new TicketCatalogHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (payload: TicketRoutingPreviewPayload) => manager.preview(payload),
		onError: error => notify.error(error)
	})
}

export function useSaveTicketArea() {
	const notify = useCatalogNotify()
	const manager = useMemo(() => new TicketAreaManager(new TicketCatalogHttpRepository()), [])
	return useMutation({
		mutationFn: (params: { id?: string; payload: CreateTicketAreaPayload | UpdateTicketAreaPayload }) =>
			params.id
				? manager.update(params.id, params.payload as UpdateTicketAreaPayload)
				: manager.create(params.payload as CreateTicketAreaPayload),
		onSuccess: response => {
			invalidateCatalog()
			notify.success(response.message || 'Área guardada correctamente.')
		},
		onError: error => notify.error(error)
	})
}

export function useDeleteTicketArea() {
	const notify = useCatalogNotify()
	const manager = useMemo(() => new TicketAreaManager(new TicketCatalogHttpRepository()), [])
	return useMutation({
		mutationFn: (id: string) => manager.remove(id),
		onSuccess: response => {
			invalidateCatalog()
			notify.success(response.message || 'Área eliminada correctamente.')
		},
		onError: error => notify.error(error)
	})
}

export function useSaveTicketCategory() {
	const notify = useCatalogNotify()
	const manager = useMemo(() => new TicketCategoryManager(new TicketCatalogHttpRepository()), [])
	return useMutation({
		mutationFn: (params: {
			id?: string
			payload: CreateTicketCategoryPayload | UpdateTicketCategoryPayload
		}) =>
			params.id
				? manager.update(params.id, params.payload as UpdateTicketCategoryPayload)
				: manager.create(params.payload as CreateTicketCategoryPayload),
		onSuccess: response => {
			invalidateCatalog()
			notify.success(response.message || 'Categoría guardada correctamente.')
		},
		onError: error => notify.error(error)
	})
}

export function useDeleteTicketCategory() {
	const notify = useCatalogNotify()
	const manager = useMemo(() => new TicketCategoryManager(new TicketCatalogHttpRepository()), [])
	return useMutation({
		mutationFn: (id: string) => manager.remove(id),
		onSuccess: response => {
			invalidateCatalog()
			notify.success(response.message || 'Categoría eliminada correctamente.')
		},
		onError: error => notify.error(error)
	})
}

export function useSaveTicketTemplate() {
	const notify = useCatalogNotify()
	const manager = useMemo(() => new TicketTemplateManager(new TicketCatalogHttpRepository()), [])
	return useMutation({
		mutationFn: (params: {
			id?: string
			payload: CreateTicketTemplatePayload | UpdateTicketTemplatePayload
		}) =>
			params.id
				? manager.update(params.id, params.payload as UpdateTicketTemplatePayload)
				: manager.create(params.payload as CreateTicketTemplatePayload),
		onSuccess: response => {
			invalidateCatalog()
			notify.success(response.message || 'Plantilla guardada correctamente.')
		},
		onError: error => notify.error(error)
	})
}

export function useDeleteTicketTemplate() {
	const notify = useCatalogNotify()
	const manager = useMemo(() => new TicketTemplateManager(new TicketCatalogHttpRepository()), [])
	return useMutation({
		mutationFn: (id: string) => manager.remove(id),
		onSuccess: response => {
			invalidateCatalog()
			notify.success(response.message || 'Plantilla eliminada correctamente.')
		},
		onError: error => notify.error(error)
	})
}

export function useSaveTicketRoutingRule() {
	const notify = useCatalogNotify()
	const manager = useMemo(
		() => new TicketRoutingRuleManager(new TicketCatalogHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (params: {
			id?: string
			payload: CreateTicketRoutingRulePayload | UpdateTicketRoutingRulePayload
		}) =>
			params.id
				? manager.update(params.id, params.payload as UpdateTicketRoutingRulePayload)
				: manager.create(params.payload as CreateTicketRoutingRulePayload),
		onSuccess: response => {
			invalidateCatalog()
			notify.success(response.message || 'Regla de enrutamiento guardada.')
		},
		onError: error => notify.error(error)
	})
}

export function useDeleteTicketRoutingRule() {
	const notify = useCatalogNotify()
	const manager = useMemo(
		() => new TicketRoutingRuleManager(new TicketCatalogHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (id: string) => manager.remove(id),
		onSuccess: response => {
			invalidateCatalog()
			notify.success(response.message || 'Regla de enrutamiento eliminada.')
		},
		onError: error => notify.error(error)
	})
}
