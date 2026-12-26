import { useMemo } from 'react'
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import {
	TicketContextDevicesLookup,
	TicketContextEmployeesLookup,
	TicketContextLocationsLookup,
	TicketMyAssetsContextGetter
} from '../application/TicketContextUseCases'
import {
	TicketAttachmentDownloader,
	TicketAttachmentUploader,
	TicketChecklistToggler,
	TicketCommentAdder
} from '../application/TicketCollaborationUseCases'
import {
	TicketCreator,
	TicketDashboardGetter,
	TicketGetter,
	TicketLister,
	TicketSlaJobRunner,
	TicketUpdater
} from '../application/TicketUseCases'
import {
	TicketApprover,
	TicketAssigner,
	TicketCancelAndCloner,
	TicketCanceller,
	TicketClaimer,
	TicketCloser,
	TicketCsatSubmitter,
	TicketPauser,
	TicketRedirector,
	TicketRejector,
	TicketReopener,
	TicketResolver,
	TicketResumer
} from '../application/TicketWorkflowUseCases'
import type {
	AddTicketCommentPayload,
	ApprovalDecisionPayload,
	AssignTicketPayload,
	CancelAndCloneTicketPayload,
	CancelTicketPayload,
	CreateTicketPayload,
	LookupTicketDevicesParams,
	PauseTicketPayload,
	RedirectTicketPayload,
	ReopenTicketPayload,
	ResolveTicketPayload,
	SubmitCsatPayload,
	TicketDashboardParams,
	TicketQueryParams,
	ToggleTicketChecklistPayload,
	UpdateTicketPayload,
	VersionedTicketPayload
} from '../domain/ticket.types'
import { TicketHttpRepository } from './service/TicketHttpRepository'

export const TICKET_QUERY_KEYS = {
	all: ['tickets'] as const,
	list: (params?: TicketQueryParams) => ['tickets', 'list', params ?? {}] as const,
	detail: (id: string) => ['tickets', 'detail', id] as const,
	dashboard: (params?: TicketDashboardParams) => ['tickets', 'dashboard', params ?? {}] as const,
	myAssets: ['tickets', 'context', 'my-assets'] as const,
	lookupDevices: (params?: LookupTicketDevicesParams) =>
		['tickets', 'context', 'lookup-devices', params ?? {}] as const,
	lookupEmployees: (search?: string) =>
		['tickets', 'context', 'lookup-employees', search ?? ''] as const,
	lookupLocations: (search?: string) =>
		['tickets', 'context', 'lookup-locations', search ?? ''] as const
}

function useTicketNotify() {
	const events = useAuthStore(state => state.events)
	return useMemo(
		() => ({
			success: (message: string) => events.notify({ type: 'success', message }),
			error: (error: unknown, ticketId?: string) => {
				if (error instanceof ConflictError) {
					if (ticketId) {
						queryClient.invalidateQueries({
							queryKey: TICKET_QUERY_KEYS.detail(ticketId)
						})
					}
					events.notify({
						type: 'error',
						message:
							error.message ||
							'El ticket fue modificado por otro usuario. Se recargaron los datos actualizados.'
					})
					return
				}
				if (error instanceof ForbiddenError) {
					events.notify({
						type: 'error',
						message: error.message || 'No tienes permiso para ejecutar esta acción.'
					})
					return
				}
				const message =
					error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
				events.notify({ type: 'error', message })
			}
		}),
		[events]
	)
}

function invalidateTicket(ticketId?: string) {
	queryClient.invalidateQueries({ queryKey: TICKET_QUERY_KEYS.all })
	if (ticketId) {
		queryClient.invalidateQueries({ queryKey: TICKET_QUERY_KEYS.detail(ticketId) })
	}
}

export function useTicketsList(params: TicketQueryParams, enabled = true) {
	const lister = useMemo(() => new TicketLister(new TicketHttpRepository()), [])
	return useQuery({
		queryKey: TICKET_QUERY_KEYS.list(params),
		queryFn: () => lister.execute(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useTicketDetail(id: string | undefined, enabled = true) {
	const getter = useMemo(() => new TicketGetter(new TicketHttpRepository()), [])
	return useQuery({
		queryKey: TICKET_QUERY_KEYS.detail(id ?? ''),
		queryFn: () => getter.execute(id ?? ''),
		enabled: enabled && Boolean(id)
	})
}

export function useTicketDashboard(params: TicketDashboardParams = {}, enabled = true) {
	const getter = useMemo(() => new TicketDashboardGetter(new TicketHttpRepository()), [])
	return useQuery({
		queryKey: TICKET_QUERY_KEYS.dashboard(params),
		queryFn: () => getter.execute(params),
		enabled
	})
}

export function useTicketMyAssetsContext(enabled = true) {
	const getter = useMemo(() => new TicketMyAssetsContextGetter(new TicketHttpRepository()), [])
	return useQuery({
		queryKey: TICKET_QUERY_KEYS.myAssets,
		queryFn: () => getter.execute(),
		enabled,
		staleTime: 1000 * 60 * 2
	})
}

export function useLookupTicketDevices(params: LookupTicketDevicesParams, enabled = true) {
	const lookup = useMemo(() => new TicketContextDevicesLookup(new TicketHttpRepository()), [])
	return useQuery({
		queryKey: TICKET_QUERY_KEYS.lookupDevices(params),
		queryFn: () => lookup.execute(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useLookupTicketEmployees(search: string, enabled = true) {
	const lookup = useMemo(() => new TicketContextEmployeesLookup(new TicketHttpRepository()), [])
	return useQuery({
		queryKey: TICKET_QUERY_KEYS.lookupEmployees(search),
		queryFn: () => lookup.execute(search),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useLookupTicketLocations(search: string, enabled = true) {
	const lookup = useMemo(() => new TicketContextLocationsLookup(new TicketHttpRepository()), [])
	return useQuery({
		queryKey: TICKET_QUERY_KEYS.lookupLocations(search),
		queryFn: () => lookup.execute(search),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useCreateTicket() {
	const notify = useTicketNotify()
	const creator = useMemo(() => new TicketCreator(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: (payload: CreateTicketPayload) => creator.execute(payload),
		onSuccess: response => {
			invalidateTicket(response.data?.id)
			notify.success(response.message || `Ticket ${response.data?.code ?? ''} creado.`)
		},
		onError: error => notify.error(error)
	})
}

export function useUpdateTicket() {
	const notify = useTicketNotify()
	const updater = useMemo(() => new TicketUpdater(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: UpdateTicketPayload }) =>
			updater.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Ticket actualizado.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useClaimTicket() {
	const notify = useTicketNotify()
	const claimer = useMemo(() => new TicketClaimer(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload?: VersionedTicketPayload }) =>
			claimer.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Ticket tomado correctamente.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useAssignTicket() {
	const notify = useTicketNotify()
	const assigner = useMemo(() => new TicketAssigner(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: AssignTicketPayload }) =>
			assigner.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Asignación actualizada.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function usePauseTicket() {
	const notify = useTicketNotify()
	const pauser = useMemo(() => new TicketPauser(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload?: PauseTicketPayload }) =>
			pauser.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Ticket pausado (esperando usuario).')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useResumeTicket() {
	const notify = useTicketNotify()
	const resumer = useMemo(() => new TicketResumer(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload?: VersionedTicketPayload }) =>
			resumer.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'SLA reanudado.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useRedirectTicket() {
	const notify = useTicketNotify()
	const redirector = useMemo(() => new TicketRedirector(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: RedirectTicketPayload }) =>
			redirector.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Ticket redirigido correctamente.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useCancelAndCloneTicket() {
	const notify = useTicketNotify()
	const cloner = useMemo(() => new TicketCancelAndCloner(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: CancelAndCloneTicketPayload }) =>
			cloner.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			invalidateTicket(response.data?.clonedTicket?.id)
			notify.success(
				response.message ||
					`Ticket anulado y clonado como ${response.data?.clonedTicket?.code ?? ''}.`
			)
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useResolveTicket() {
	const notify = useTicketNotify()
	const resolver = useMemo(() => new TicketResolver(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: ResolveTicketPayload }) =>
			resolver.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Ticket resuelto correctamente.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useReopenTicket() {
	const notify = useTicketNotify()
	const reopener = useMemo(() => new TicketReopener(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload?: ReopenTicketPayload }) =>
			reopener.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Ticket reabierto.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useCloseTicket() {
	const notify = useTicketNotify()
	const closer = useMemo(() => new TicketCloser(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload?: VersionedTicketPayload }) =>
			closer.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Ticket cerrado.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useCancelTicket() {
	const notify = useTicketNotify()
	const canceller = useMemo(() => new TicketCanceller(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: CancelTicketPayload }) =>
			canceller.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Ticket cancelado.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useApproveTicket() {
	const notify = useTicketNotify()
	const approver = useMemo(() => new TicketApprover(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload?: ApprovalDecisionPayload }) =>
			approver.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Ticket aprobado.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useRejectTicket() {
	const notify = useTicketNotify()
	const rejector = useMemo(() => new TicketRejector(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload?: ApprovalDecisionPayload }) =>
			rejector.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || 'Solicitud rechazada.')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useSubmitTicketCsat() {
	const notify = useTicketNotify()
	const submitter = useMemo(() => new TicketCsatSubmitter(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: SubmitCsatPayload }) =>
			submitter.execute(id, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.id)
			notify.success(response.message || '¡Gracias por calificar la atención!')
		},
		onError: (error, variables) => notify.error(error, variables.id)
	})
}

export function useAddTicketComment() {
	const notify = useTicketNotify()
	const adder = useMemo(() => new TicketCommentAdder(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({ ticketId, payload }: { ticketId: string; payload: AddTicketCommentPayload }) =>
			adder.execute(ticketId, payload),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.ticketId)
			notify.success(response.message || 'Comentario agregado.')
		},
		onError: (error, variables) => notify.error(error, variables.ticketId)
	})
}

export function useUploadTicketAttachment() {
	const notify = useTicketNotify()
	const uploader = useMemo(() => new TicketAttachmentUploader(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({
			ticketId,
			file,
			commentId
		}: {
			ticketId: string
			file: File
			commentId?: string
		}) => uploader.execute(ticketId, file, commentId),
		onSuccess: (response, variables) => {
			invalidateTicket(variables.ticketId)
			notify.success(response.message || 'Adjunto subido correctamente.')
		},
		onError: (error, variables) => notify.error(error, variables.ticketId)
	})
}

export function useDownloadTicketAttachment() {
	const notify = useTicketNotify()
	const downloader = useMemo(() => new TicketAttachmentDownloader(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({
			ticketId,
			attachmentId,
			fallbackName
		}: {
			ticketId: string
			attachmentId: string
			fallbackName?: string
		}) => downloader.execute(ticketId, attachmentId, fallbackName),
		onError: error => notify.error(error)
	})
}

export function useToggleTicketChecklistItem() {
	const notify = useTicketNotify()
	const toggler = useMemo(() => new TicketChecklistToggler(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: ({
			ticketId,
			itemId,
			payload
		}: {
			ticketId: string
			itemId: string
			payload: ToggleTicketChecklistPayload
		}) => toggler.execute(ticketId, itemId, payload),
		onSuccess: (_response, variables) => {
			invalidateTicket(variables.ticketId)
		},
		onError: (error, variables) => notify.error(error, variables.ticketId)
	})
}

export function useRunTicketSlaCheck() {
	const notify = useTicketNotify()
	const runner = useMemo(() => new TicketSlaJobRunner(new TicketHttpRepository()), [])
	return useMutation({
		mutationFn: () => runner.execute(),
		onSuccess: response => {
			invalidateTicket()
			const { evaluatedSla, transitionedToAtRisk, transitionedToBreached, autoClosed } =
				response.data
			notify.success(
				response.message ||
					`SLA evaluado: ${evaluatedSla} revisados, ${transitionedToAtRisk} en riesgo, ${transitionedToBreached} vencidos, ${autoClosed} autocerrados.`
			)
		},
		onError: error => notify.error(error)
	})
}
