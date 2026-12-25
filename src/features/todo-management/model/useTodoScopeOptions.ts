import { useMemo } from 'react'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import { useGetAllUnidad } from '@/entities/employee/unidad/infra/hook/useGetAllUnidad'
import { RoleOptions } from '@/entities/role/domain/entity/RoleOptions'
import { TODO_PRIORITIES, TODO_PRIORITY_LABELS } from '@/entities/todo/domain/todo.types'
import {
	canUseTeamTodoVisibility,
	collectUnidadSubtreeIds,
	filterUnidadesForTodoScope,
	filterUsersForTodoScope
} from '@/entities/todo/domain/todoScope'
import { useGetAllUser } from '@/entities/user/infra/hooks/useGetAlUser'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { useAuthStore } from '@/features/auth/model/useAuthStore'

export function useTodoScopeOptions() {
	const user = useAuthStore(state => state.user)
	const { allowedCategoryIds } = usePermissionCheck()
	const isAdmin = user?.roleId === RoleOptions.ADMIN

	const unidadesQuery = useGetAllUnidad({
		pageNumber: 1,
		pageSize: 500,
		orderBy: 'name',
		orderType: OrderTypes.ASC
	})
	const usersQuery = useGetAllUser({})

	const allUnidades = useMemo(() => unidadesQuery.data?.data ?? [], [unidadesQuery.data?.data])
	const allUsers = useMemo(() => usersQuery.data?.data ?? [], [usersQuery.data?.data])
	const currentUserFromList = useMemo(
		() => allUsers.find(candidate => candidate.id === user?.id),
		[allUsers, user?.id]
	)
	const userUnidadId =
		user?.employee?.unidadId ?? currentUserFromList?.employee?.unidadId ?? null
	const isResolvingUserUnidad = !isAdmin && !user?.employee?.unidadId && usersQuery.isLoading
	const canUseTeamVisibility =
		isResolvingUserUnidad || canUseTeamTodoVisibility({ isAdmin, userUnidadId })

	const allowedUnidadIds = useMemo(
		() => collectUnidadSubtreeIds(allUnidades, userUnidadId),
		[allUnidades, userUnidadId]
	)

	const priorityOptions = useMemo(
		() =>
			TODO_PRIORITIES.map(value => ({
				value,
				label: TODO_PRIORITY_LABELS[value]
			})),
		[]
	)

	const unidadOptions = useMemo(
		() =>
			filterUnidadesForTodoScope(allUnidades, { isAdmin, userUnidadId }).map(u => ({
				value: u.id,
				label: u.name
			})),
		[allUnidades, isAdmin, userUnidadId]
	)

	const userOptions = useMemo(
		() =>
			filterUsersForTodoScope(allUsers, {
				isAdmin,
				currentUserId: user?.id,
				allowedUnidadIds
			}).map(u => ({
				value: u.id,
				label: u.employee
					? `${[u.employee.name, u.employee.lastName].filter(Boolean).join(' ')} (@${u.userName})`
					: u.userName
			})),
		[allUsers, isAdmin, user?.id, allowedUnidadIds]
	)

	return {
		user,
		allowedCategoryIds,
		isAdmin,
		userUnidadId,
		isResolvingUserUnidad,
		canUseTeamVisibility,
		allowedUnidadIds,
		priorityOptions,
		unidadOptions,
		userOptions
	}
}
