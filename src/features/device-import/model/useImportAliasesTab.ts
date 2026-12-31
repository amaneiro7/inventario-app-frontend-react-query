import { useCallback, useMemo, useRef, useState } from 'react'
import type {
	ImportAliasDto,
	ImportAliasEntityType
} from '@/entities/deviceImport/domain/deviceImport.types'
import {
	useDeleteImportAlias,
	useImportAliases,
	useSaveImportAliases
} from '@/entities/deviceImport/infra/useDeviceImportQueries'
import type { ModalRef } from '@/shared/ui/Modal/Modal'
import { filterImportAliases } from './importAliasesHelpers'

export function useImportAliasesTab() {
	const deleteDialogRef = useRef<ModalRef>(null)

	const [entityFilter, setEntityFilter] = useState<ImportAliasEntityType | ''>('')
	const [searchTerm, setSearchTerm] = useState('')
	const [aliasToDelete, setAliasToDelete] = useState<ImportAliasDto | null>(null)

	const [newEntityType, setNewEntityType] = useState<ImportAliasEntityType>('LOCATION')
	const [newSourceValue, setNewSourceValue] = useState('')
	const [newTargetId, setNewTargetId] = useState('')

	const {
		data: aliases = [],
		isLoading,
		isFetching
	} = useImportAliases(entityFilter || undefined)
	const saveMutation = useSaveImportAliases()
	const deleteMutation = useDeleteImportAlias()

	const filteredAliases = useMemo(
		() => filterImportAliases(aliases, searchTerm),
		[aliases, searchTerm]
	)

	const handleNewEntityTypeChange = useCallback((nextType: ImportAliasEntityType) => {
		setNewEntityType(nextType)
		setNewTargetId('')
	}, [])

	const handleSaveNew = useCallback(
		async (event: React.FormEvent) => {
			event.preventDefault()
			if (!newSourceValue.trim() || !newTargetId.trim()) return
			try {
				await saveMutation.mutateAsync([
					{
						entityType: newEntityType,
						sourceValue: newSourceValue.trim(),
						targetId: newTargetId.trim()
					}
				])
				setNewSourceValue('')
				setNewTargetId('')
			} catch {
				// Notificado por el hook
			}
		},
		[newEntityType, newSourceValue, newTargetId, saveMutation]
	)

	const openDeleteDialog = useCallback((alias: ImportAliasDto) => {
		setAliasToDelete(alias)
		deleteDialogRef.current?.handleOpen()
	}, [])

	const closeDeleteDialog = useCallback(() => {
		deleteDialogRef.current?.handleClose()
		setAliasToDelete(null)
	}, [])

	const handleConfirmDelete = useCallback(async () => {
		if (!aliasToDelete) return
		const id = aliasToDelete.id
		deleteDialogRef.current?.handleClose()
		setAliasToDelete(null)
		try {
			await deleteMutation.mutateAsync(id)
		} catch {
			// Notificado por el hook
		}
	}, [aliasToDelete, deleteMutation])

	return {
		deleteDialogRef,
		entityFilter,
		setEntityFilter,
		searchTerm,
		setSearchTerm,
		aliasToDelete,
		newEntityType,
		newSourceValue,
		setNewSourceValue,
		newTargetId,
		setNewTargetId,
		filteredAliases,
		isLoading,
		isFetching,
		isSaving: saveMutation.isPending,
		isDeleting: deleteMutation.isPending,
		handleNewEntityTypeChange,
		handleSaveNew,
		openDeleteDialog,
		closeDeleteDialog,
		handleConfirmDelete
	}
}
