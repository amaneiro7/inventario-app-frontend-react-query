import { type UnidadDto } from '@/entities/employee/unidad/domain/dto/Unidad.dto'
import { isCategoryAllowed } from '@/features/auth/lib/allowedCategories'

export interface TodoAssignableUser {
	id: string
	employee?: { unidadId?: string | null } | null
}

export interface TodoUnidadScopeParams {
	isAdmin: boolean
	userUnidadId?: string | null
}

export interface TodoUserScopeParams {
	isAdmin: boolean
	currentUserId?: string | null
	allowedUnidadIds: ReadonlySet<string>
}

/**
 * Recorre la jerarquía de unidades (`parentId`) y retorna el conjunto de IDs
 * perteneciente a `rootUnidadId` y todas sus unidades hijas descendientes.
 */
export function collectUnidadSubtreeIds(
	unidades: readonly Pick<UnidadDto, 'id' | 'parentId'>[],
	rootUnidadId?: string | null
): Set<string> {
	const result = new Set<string>()
	if (!rootUnidadId) {
		return result
	}

	const existsRoot = unidades.some(unidad => unidad.id === rootUnidadId)
	if (!existsRoot) {
		result.add(rootUnidadId)
		return result
	}

	const childrenByParent = new Map<string, string[]>()
	for (const unidad of unidades) {
		if (!unidad.parentId) continue
		const bucket = childrenByParent.get(unidad.parentId) ?? []
		bucket.push(unidad.id)
		childrenByParent.set(unidad.parentId, bucket)
	}

	const queue: string[] = [rootUnidadId]
	while (queue.length > 0) {
		const currentId = queue.shift()
		if (!currentId || result.has(currentId)) continue
		result.add(currentId)
		const children = childrenByParent.get(currentId)
		if (children) {
			for (const childId of children) {
				if (!result.has(childId)) {
					queue.push(childId)
				}
			}
		}
	}

	return result
}

/**
 * Indica si un usuario puede crear/gestionar tareas o lotes con visibilidad "equipo".
 * Los administradores siempre pueden; los demás usuarios requieren tener una unidad asignada.
 */
export function canUseTeamTodoVisibility({
	isAdmin,
	userUnidadId
}: TodoUnidadScopeParams): boolean {
	return isAdmin || Boolean(userUnidadId)
}

/**
 * Filtra el catálogo de unidades al subárbol directo del usuario actual (salvo Admin).
 */
export function filterUnidadesForTodoScope<T extends Pick<UnidadDto, 'id' | 'parentId'>>(
	unidades: readonly T[],
	{ isAdmin, userUnidadId }: TodoUnidadScopeParams
): T[] {
	if (isAdmin) {
		return [...unidades]
	}
	if (!userUnidadId) {
		return []
	}
	const allowedIds = collectUnidadSubtreeIds(unidades, userUnidadId)
	return unidades.filter(unidad => allowedIds.has(unidad.id))
}

/**
 * Filtra usuarios asignables: administradores ven todos; el resto solo puede asignar
 * a usuarios cuya unidad pertenezca a su subárbol jerárquico (o auto-asignarse).
 */
export function filterUsersForTodoScope<T extends TodoAssignableUser>(
	users: readonly T[],
	{ isAdmin, currentUserId, allowedUnidadIds }: TodoUserScopeParams
): T[] {
	if (isAdmin) {
		return [...users]
	}

	return users.filter(candidate => {
		if (currentUserId && candidate.id === currentUserId) {
			return true
		}
		const candidateUnidadId = candidate.employee?.unidadId
		return Boolean(candidateUnidadId && allowedUnidadIds.has(candidateUnidadId))
	})
}

/**
 * Filtra dispositivos por la política ABAC `allowedCategoryIds` del usuario.
 */
export function filterDevicesByAllowedCategories<T extends { categoryId: string }>(
	devices: readonly T[],
	allowedCategoryIds?: readonly string[] | null
): T[] {
	if (!allowedCategoryIds) {
		return [...devices]
	}
	return devices.filter(device => isCategoryAllowed(device.categoryId, allowedCategoryIds))
}
