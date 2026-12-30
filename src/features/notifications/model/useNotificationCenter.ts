import { useCallback, useContext, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AuthContext } from '@/app/providers/AuthContext'
import { TicketLister } from '@/entities/ticket/application/TicketUseCases'
import { TicketHttpRepository } from '@/entities/ticket/infra/service/TicketHttpRepository'
import { TodoGetByCriteria } from '@/entities/todo/application/TodoUseCases'
import { TodoHttpRepository } from '@/entities/todo/infra/service/TodoHttpRepository'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { FEATURE_FLAGS } from '@/shared/config/featureFlags'
import { PERMISSIONS } from '@/shared/config/permissions'
import { buildNotifications } from './buildNotifications'

const SEEN_STORAGE_KEY = 'srvsoporte-notifications-seen-v1'
const MAX_STORED_SEEN_IDS = 200

function readSeenIds(): string[] {
	try {
		const raw = window.localStorage.getItem(SEEN_STORAGE_KEY)
		if (!raw) return []
		const parsed = JSON.parse(raw)
		return Array.isArray(parsed) ? parsed.filter(id => typeof id === 'string') : []
	} catch {
		return []
	}
}

function writeSeenIds(ids: string[]) {
	try {
		window.localStorage.setItem(
			SEEN_STORAGE_KEY,
			JSON.stringify(ids.slice(-MAX_STORED_SEEN_IDS))
		)
	} catch {
		// Ignorar errores de acceso a localStorage
	}
}

/**
 * Consulta alertas operativas ligeras (tickets asignados, SLA, aprobaciones y tareas)
 * sin requerir endpoints adicionales del backend y gestiona el estado de lectura local.
 */
export function useNotificationCenter() {
	const {
		auth: { user }
	} = useContext(AuthContext)
	const { hasPermission } = usePermissionCheck()
	const [seenIds, setSeenIds] = useState<string[]>(() => readSeenIds())

	const canCheckTickets =
		Boolean(user) &&
		FEATURE_FLAGS.ticketsModule &&
		(hasPermission(PERMISSIONS.TICKETS.READ_LIST) ||
			hasPermission(PERMISSIONS.TICKETS.READ_OWN))
	const canCheckApprovals =
		Boolean(user) &&
		FEATURE_FLAGS.ticketsModule &&
		(hasPermission(PERMISSIONS.TICKETS.APPROVE) ||
			hasPermission(PERMISSIONS.TICKETS.READ_LIST))
	const canCheckTodos = Boolean(user) && hasPermission(PERMISSIONS.TODOS.READ_LIST)

	const ticketLister = useMemo(() => new TicketLister(new TicketHttpRepository()), [])
	const todoSearcher = useMemo(() => new TodoGetByCriteria(new TodoHttpRepository()), [])

	const assignedTicketsQuery = useQuery({
		queryKey: ['notifications', 'tickets-assigned'],
		queryFn: () => ticketLister.execute({ view: 'assigned', page: 1, pageSize: 15 }),
		enabled: canCheckTickets,
		staleTime: 60_000,
		refetchInterval: 120_000,
		retry: false,
		refetchOnWindowFocus: false
	})

	const approvalTicketsQuery = useQuery({
		queryKey: ['notifications', 'tickets-approvals'],
		queryFn: () => ticketLister.execute({ view: 'approvals', page: 1, pageSize: 10 }),
		enabled: canCheckApprovals,
		staleTime: 60_000,
		refetchInterval: 120_000,
		retry: false,
		refetchOnWindowFocus: false
	})

	const todosQuery = useQuery({
		queryKey: ['notifications', 'todos-assigned', user?.id],
		queryFn: () => todoSearcher.search({ assignedTo: user?.id, pageSize: 15 }),
		enabled: canCheckTodos && Boolean(user?.id),
		staleTime: 60_000,
		refetchInterval: 120_000,
		retry: false,
		refetchOnWindowFocus: false
	})

	const notifications = useMemo(
		() =>
			buildNotifications({
				assignedTickets: assignedTicketsQuery.data?.data ?? [],
				approvalTickets: approvalTicketsQuery.data?.data ?? [],
				todos: todosQuery.data?.data ?? []
			}),
		[
			assignedTicketsQuery.data?.data,
			approvalTicketsQuery.data?.data,
			todosQuery.data?.data
		]
	)

	const seenSet = useMemo(() => new Set(seenIds), [seenIds])
	const isSeen = useCallback((id: string) => seenSet.has(id), [seenSet])

	const unreadNotifications = useMemo(
		() => notifications.filter(item => !seenSet.has(item.id)),
		[notifications, seenSet]
	)

	const unreadCount = unreadNotifications.length
	const urgentCount = unreadNotifications.filter(item => item.severity === 'danger').length

	const markAsSeen = useCallback((id: string) => {
		setSeenIds(prev => {
			if (prev.includes(id)) return prev
			const next = [...prev, id].slice(-MAX_STORED_SEEN_IDS)
			writeSeenIds(next)
			return next
		})
	}, [])

	const markAllAsSeen = useCallback(() => {
		setSeenIds(prev => {
			const merged = Array.from(new Set([...prev, ...notifications.map(item => item.id)]))
				.slice(-MAX_STORED_SEEN_IDS)
			writeSeenIds(merged)
			return merged
		})
	}, [notifications])

	const refresh = useCallback(() => {
		if (canCheckTickets) void assignedTicketsQuery.refetch()
		if (canCheckApprovals) void approvalTicketsQuery.refetch()
		if (canCheckTodos && user?.id) void todosQuery.refetch()
	}, [
		canCheckTickets,
		canCheckApprovals,
		canCheckTodos,
		user?.id,
		assignedTicketsQuery,
		approvalTicketsQuery,
		todosQuery
	])

	return {
		notifications,
		unreadCount,
		totalCount: notifications.length,
		urgentCount,
		isLoading:
			assignedTicketsQuery.isLoading ||
			approvalTicketsQuery.isLoading ||
			todosQuery.isLoading,
		isFetching:
			assignedTicketsQuery.isFetching ||
			approvalTicketsQuery.isFetching ||
			todosQuery.isFetching,
		hasAnySource: canCheckTickets || canCheckApprovals || canCheckTodos,
		canCheckTickets,
		canCheckTodos,
		isSeen,
		markAsSeen,
		markAllAsSeen,
		refresh
	}
}
