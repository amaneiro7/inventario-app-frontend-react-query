import { useMemo } from 'react'
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import {
	TodoBatchGetByCriteria,
	TodoBatchGetter,
	TodoBulkCreator
} from '../application/TodoBatchUseCases'
import {
	TodoChecklistAdder,
	TodoChecklistDeleter,
	TodoChecklistUpdater,
	TodoCommentAdder
} from '../application/TodoCollaborationUseCases'
import {
	TodoClaimer,
	TodoCreator,
	TodoDeleter,
	TodoGetByCriteria,
	TodoGetter
} from '../application/TodoUseCases'
import {
	type BulkTodoJsonPayload,
	type CreateTodoPayload,
	type TodoQueryParams,
	type UpdateTodoPayload
} from '../domain/todo.types'
import { TodoHttpRepository } from './service/TodoHttpRepository'

export const TODO_QUERY_KEYS = {
	all: ['todos'] as const,
	detail: (id: string) => ['todos', 'detail', id] as const,
	batches: ['todos', 'batches'] as const,
	batchDetail: (id: string) => ['todos', 'batches', 'detail', id] as const
}

function useNotify() {
	const events = useAuthStore(state => state.events)
	return useMemo(
		() => ({
			success: (message: string) => events.notify({ type: 'success', message }),
			error: (error: unknown) => {
				const message =
					error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
				events.notify({ type: 'error', message })
			}
		}),
		[events]
	)
}

export function useTodosList(params: TodoQueryParams, enabled = true) {
	const searchUseCase = useMemo(() => new TodoGetByCriteria(new TodoHttpRepository()), [])
	return useQuery({
		queryKey: [...TODO_QUERY_KEYS.all, params],
		queryFn: () => searchUseCase.search(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useTodoDetail(id: string | undefined, enabled = true) {
	const getter = useMemo(() => new TodoGetter(new TodoHttpRepository()), [])
	return useQuery({
		queryKey: TODO_QUERY_KEYS.detail(id ?? ''),
		queryFn: () => getter.execute(id ?? ''),
		enabled: enabled && Boolean(id)
	})
}

export function useTodoBatchesList(
	params: { pageNumber?: number; pageSize?: number },
	enabled = true
) {
	const searchUseCase = useMemo(() => new TodoBatchGetByCriteria(new TodoHttpRepository()), [])
	return useQuery({
		queryKey: [...TODO_QUERY_KEYS.batches, params],
		queryFn: () => searchUseCase.search(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useTodoBatchDetail(id: string | undefined, enabled = true) {
	const getter = useMemo(() => new TodoBatchGetter(new TodoHttpRepository()), [])
	return useQuery({
		queryKey: TODO_QUERY_KEYS.batchDetail(id ?? ''),
		queryFn: () => getter.execute(id ?? ''),
		enabled: enabled && Boolean(id)
	})
}

export function useSaveTodoMutation() {
	const notify = useNotify()
	const creator = useMemo(() => new TodoCreator(new TodoHttpRepository()), [])
	return useMutation({
		mutationFn: (
			input:
				| { id?: undefined; payload: CreateTodoPayload }
				| { id: string; payload: UpdateTodoPayload }
		) => creator.create(input),
		onSuccess: (res, variables) => {
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.all })
			if (variables.id) {
				void queryClient.invalidateQueries({
					queryKey: TODO_QUERY_KEYS.detail(variables.id)
				})
			}
			notify.success(res?.message || 'Tarea guardada correctamente.')
		},
		onError: notify.error
	})
}

export function useClaimTodoMutation() {
	const notify = useNotify()
	const claimer = useMemo(() => new TodoClaimer(new TodoHttpRepository()), [])
	return useMutation({
		mutationFn: (params: { id: string; startImmediately?: boolean }) =>
			claimer.execute(params),
		onSuccess: (res, variables) => {
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.all })
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.detail(variables.id) })
			notify.success(res?.message || 'Tarea tomada correctamente.')
		},
		onError: notify.error
	})
}

export function useDeleteTodoMutation() {
	const notify = useNotify()
	const deleter = useMemo(() => new TodoDeleter(new TodoHttpRepository()), [])
	return useMutation({
		mutationFn: (id: string) => deleter.execute(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.all })
			notify.success(res?.message || 'Tarea eliminada correctamente.')
		},
		onError: notify.error
	})
}

export function useAddTodoChecklistMutation() {
	const notify = useNotify()
	const adder = useMemo(() => new TodoChecklistAdder(new TodoHttpRepository()), [])
	return useMutation({
		mutationFn: (params: { todoId: string; label: string }) => adder.execute(params),
		onSuccess: (_res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: TODO_QUERY_KEYS.detail(variables.todoId)
			})
		},
		onError: notify.error
	})
}

export function useUpdateTodoChecklistMutation() {
	const notify = useNotify()
	const updater = useMemo(() => new TodoChecklistUpdater(new TodoHttpRepository()), [])
	return useMutation({
		mutationFn: (params: {
			todoId: string
			itemId: string
			isCompleted?: boolean
			label?: string
		}) => updater.execute(params),
		onSuccess: (_res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: TODO_QUERY_KEYS.detail(variables.todoId)
			})
		},
		onError: notify.error
	})
}

export function useDeleteTodoChecklistMutation() {
	const notify = useNotify()
	const deleter = useMemo(() => new TodoChecklistDeleter(new TodoHttpRepository()), [])
	return useMutation({
		mutationFn: (params: { todoId: string; itemId: string }) => deleter.execute(params),
		onSuccess: (_res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: TODO_QUERY_KEYS.detail(variables.todoId)
			})
		},
		onError: notify.error
	})
}

export function useAddTodoCommentMutation() {
	const notify = useNotify()
	const adder = useMemo(() => new TodoCommentAdder(new TodoHttpRepository()), [])
	return useMutation({
		mutationFn: (params: { todoId: string; body: string }) => adder.execute(params),
		onSuccess: (res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: TODO_QUERY_KEYS.detail(variables.todoId)
			})
			notify.success(res?.message || 'Comentario agregado.')
		},
		onError: notify.error
	})
}

export function useCreateTodoBulkMutation() {
	const notify = useNotify()
	const creator = useMemo(() => new TodoBulkCreator(new TodoHttpRepository()), [])
	return useMutation({
		mutationFn: (
			input:
				| { mode: 'json'; payload: BulkTodoJsonPayload }
				| { mode: 'excel'; formData: FormData }
		) => creator.execute(input),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.all })
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.batches })
			notify.success(res?.message || 'Lote de tareas generado correctamente.')
		},
		onError: notify.error
	})
}
