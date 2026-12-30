import { useCallback, useMemo, useState } from 'react'
import { useGetAllPermissions } from '@/entities/accessControl/permission/infra/hooks/useGetAllPermission'
import { type PermissionDto } from '@/entities/accessControl/permission/domain/dto/Permission.dto'
import {
	describePermission,
	type PermissionLevel,
	type PermissionMeta
} from '@/shared/config/permissionMetadata'

export interface EnrichedPermissionItem {
	dto: PermissionDto
	meta: PermissionMeta
}

export interface PermissionModuleGroup {
	moduleLabel: string
	items: EnrichedPermissionItem[]
	selectedCount: number
	totalCount: number
}

interface UsePermissionTransferListProps {
	permissions: PermissionDto['id'][]
	onAddPermission: (name: 'addPermission', value: string) => void
	onRemovePermission: (name: 'removePermission', value: string) => void
}

function normalizeText(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim()
}

export const usePermissionTransferList = ({
	permissions,
	onAddPermission,
	onRemovePermission
}: UsePermissionTransferListProps) => {
	const [searchQuery, setSearchQuery] = useState('')
	const [levelFilter, setLevelFilter] = useState<'all' | PermissionLevel>('all')
	const [onlySelected, setOnlySelected] = useState(false)

	const { data: allPermissions, isLoading: loading } = useGetAllPermissions({ pageSize: 500 })

	const selectedSet = useMemo(() => new Set(permissions), [permissions])

	const enrichedPermissions = useMemo<EnrichedPermissionItem[]>(() => {
		const raw = allPermissions?.data ?? []
		return raw
			.map(dto => ({
				dto,
				meta: describePermission(dto.name)
			}))
			.sort((a, b) => {
				const moduleCmp = a.meta.moduleLabel.localeCompare(b.meta.moduleLabel, 'es')
				if (moduleCmp !== 0) return moduleCmp
				return a.meta.actionLabel.localeCompare(b.meta.actionLabel, 'es')
			})
	}, [allPermissions?.data])

	const moduleGroups = useMemo<PermissionModuleGroup[]>(() => {
		const normalizedSearch = normalizeText(searchQuery)
		const map = new Map<string, EnrichedPermissionItem[]>()

		for (const item of enrichedPermissions) {
			const isSelected = selectedSet.has(item.dto.id)
			if (onlySelected && !isSelected) continue
			if (levelFilter !== 'all' && item.meta.level !== levelFilter) continue

			if (normalizedSearch) {
				const haystack = normalizeText(
					`${item.dto.name} ${item.dto.description ?? ''} ${item.meta.moduleLabel} ${item.meta.humanLabel} ${item.meta.hint}`
				)
				if (!haystack.includes(normalizedSearch)) continue
			}

			const existing = map.get(item.meta.moduleLabel)
			if (existing) {
				existing.push(item)
			} else {
				map.set(item.meta.moduleLabel, [item])
			}
		}

		return Array.from(map.entries())
			.sort(([a], [b]) => a.localeCompare(b, 'es'))
			.map(([moduleLabel, items]) => ({
				moduleLabel,
				items,
				selectedCount: items.filter(item => selectedSet.has(item.dto.id)).length,
				totalCount: items.length
			}))
	}, [enrichedPermissions, searchQuery, levelFilter, onlySelected, selectedSet])

	const togglePermission = useCallback(
		(permissionId: string) => {
			if (selectedSet.has(permissionId)) {
				onRemovePermission('removePermission', permissionId)
			} else {
				onAddPermission('addPermission', permissionId)
			}
		},
		[selectedSet, onAddPermission, onRemovePermission]
	)

	const selectModuleAll = useCallback(
		(items: EnrichedPermissionItem[]) => {
			for (const item of items) {
				if (!selectedSet.has(item.dto.id)) {
					onAddPermission('addPermission', item.dto.id)
				}
			}
		},
		[selectedSet, onAddPermission]
	)

	const selectModuleReadOnly = useCallback(
		(items: EnrichedPermissionItem[]) => {
			for (const item of items) {
				const isRead = item.meta.level === 'read'
				const isSelected = selectedSet.has(item.dto.id)
				if (isRead && !isSelected) {
					onAddPermission('addPermission', item.dto.id)
				} else if (!isRead && isSelected) {
					onRemovePermission('removePermission', item.dto.id)
				}
			}
		},
		[selectedSet, onAddPermission, onRemovePermission]
	)

	const clearModule = useCallback(
		(items: EnrichedPermissionItem[]) => {
			for (const item of items) {
				if (selectedSet.has(item.dto.id)) {
					onRemovePermission('removePermission', item.dto.id)
				}
			}
		},
		[selectedSet, onRemovePermission]
	)

	return {
		loading,
		searchQuery,
		setSearchQuery,
		levelFilter,
		setLevelFilter,
		onlySelected,
		setOnlySelected,
		selectedSet,
		totalCount: enrichedPermissions.length,
		selectedCount: permissions.length,
		moduleGroups,
		togglePermission,
		selectModuleAll,
		selectModuleReadOnly,
		clearModule
	}
}
