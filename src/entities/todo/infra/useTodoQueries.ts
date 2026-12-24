import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import {
	type BulkTodoJsonPayload,
	type CreateTodoPayload,
	type TodoQueryParams,
	type UpdateTodoPayload
} from '../domain/todo.types'
import { todoApi } from './todoApi'

export const TODO_QUERY_KEYS = {
	all: ['todos'] as const,
	detail: (id: string) => ['todos', 'detail', id] as const,
	batches: ['todos', 'batches'] as const,
	batchDetail: (id: string) => ['todos', 'batches', 'detail', id] as const
}

function notifySuccess(message: string) {
	useAuthStore.getState().events.notify({ type: 'success', message })
}

function notifyError(error: unknown) {
	const message = error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
	useAuthStore.getState().events.notify({ type: 'error', message })
}

export function useTodosList(params: TodoQueryParams, enabled = true) {
	return useQuery({
		queryKey: [...TODO_QUERY_KEYS.all, params],
		queryFn: () => todoApi.listTodos(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useTodoDetail(id: string | undefined, enabled = true) {
	return useQuery({
		queryKey: TODO_QUERY_KEYS.detail(id ?? ''),
		queryFn: () => todoApi.getTodoById(id ?? ''),
		enabled: enabled && Boolean(id)
	})
}

export function useTodoBatchesList(
	params: { pageNumber?: number; pageSize?: number },
	enabled = true
) {
	return useQuery({
		queryKey: [...TODO_QUERY_KEYS.batches, params],
		queryFn: () => todoApi.listBatches(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useTodoBatchDetail(id: string | undefined, enabled = true) {
	return useQuery({
		queryKey: TODO_QUERY_KEYS.batchDetail(id ?? ''),
		queryFn: () => todoApi.getBatchById(id ?? ''),
		enabled: enabled && Boolean(id)
	})
}

export function useSaveTodoMutation() {
	return useMutation({
		mutationFn: async ({
			id,
			payload
		}:
			| { id?: undefined; payload: CreateTodoPayload }
			| { id: string; payload: UpdateTodoPayload }) => {
			if (id) {
				return await todoApi.updateTodo(id, payload as UpdateTodoPayload)
			}
			return await todoApi.createTodo(payload as CreateTodoPayload)
		},
		onSuccess: (res, variables) => {
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.all })
			if (variables.id) {
				void queryClient.invalidateQueries({
					queryKey: TODO_QUERY_KEYS.detail(variables.id)
				})
			}
			notifySuccess(res?.message || 'Tarea guardada correctamente.')
		},
		onError: notifyError
	})
}

export function useClaimTodoMutation() {
	return useMutation({
		mutationFn: ({
			id,
			startImmediately = true
		}: {
			id: string
			startImmediately?: boolean
		}) => todoApi.claimTodo(id, { startImmediately }),
		onSuccess: (res, variables) => {
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.all })
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.detail(variables.id) })
			notifySuccess(res?.message || 'Tarea tomada correctamente.')
		},
		onError: notifyError
	})
}

export function useDeleteTodoMutation() {
	return useMutation({
		mutationFn: (id: string) => todoApi.deleteTodo(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.all })
			notifySuccess(res?.message || 'Tarea eliminada correctamente.')
		},
		onError: notifyError
	})
}

export function useAddTodoChecklistMutation() {
	return useMutation({
		mutationFn: ({ todoId, label }: { todoId: string; label: string }) =>
			todoApi.addChecklistItem(todoId, { label }),
		onSuccess: (_res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: TODO_QUERY_KEYS.detail(variables.todoId)
			})
		},
		onError: notifyError
	})
}

export function useUpdateTodoChecklistMutation() {
	return useMutation({
		mutationFn: ({
			todoId,
			itemId,
			isCompleted,
			label
		}: {
			todoId: string
			itemId: string
			isCompleted?: boolean
			label?: string
		}) => todoApi.updateChecklistItem(todoId, itemId, { isCompleted, label }),
		onSuccess: (_res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: TODO_QUERY_KEYS.detail(variables.todoId)
			})
		},
		onError: notifyError
	})
}

export function useDeleteTodoChecklistMutation() {
	return useMutation({
		mutationFn: ({ todoId, itemId }: { todoId: string; itemId: string }) =>
			todoApi.deleteChecklistItem(todoId, itemId),
		onSuccess: (_res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: TODO_QUERY_KEYS.detail(variables.todoId)
			})
		},
		onError: notifyError
	})
}

export function useAddTodoCommentMutation() {
	return useMutation({
		mutationFn: ({ todoId, body }: { todoId: string; body: string }) =>
			todoApi.addComment(todoId, body),
		onSuccess: (res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: TODO_QUERY_KEYS.detail(variables.todoId)
			})
			notifySuccess(res?.message || 'Comentario agregado.')
		},
		onError: notifyError
	})
}

export function useCreateTodoBulkMutation() {
	return useMutation({
		mutationFn: async (input: { mode: 'json'; payload: BulkTodoJsonPayload } | { mode: 'excel'; formData: FormData }) => {
			if (input.mode === 'excel') {
				return await todoApi.createBulkExcel(input.formData)
			}
			return await todoApi.createBulkJson(input.payload)
		},
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.all })
			void queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEYS.batches })
			notifySuccess(res?.message || 'Lote de tareas generado correctamente.')
		},
		onError: notifyError
	})
}
