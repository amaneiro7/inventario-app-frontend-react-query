import { useCallback, useRef, useState } from 'react'
import type {
	TicketAreaDto,
	TicketCategoryDto,
	TicketTemplateDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import {
	useDeleteTicketArea,
	useDeleteTicketCategory,
	useDeleteTicketTemplate,
	useTicketFullCatalog
} from '@/entities/ticket/infra/useTicketCatalogQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import type { ModalRef } from '@/shared/ui/Modal/Modal'

export type CatalogSubTab = 'tree' | 'routing'

export interface DeleteCatalogTarget {
	kind: 'area' | 'category' | 'template'
	id: string
	label: string
}

/**
 * Gestiona estado, modales y mutaciones de administración del catálogo de tickets.
 */
export function useTicketCatalogAdmin() {
	const { hasPermission } = usePermissionCheck()
	const canManage = hasPermission(PERMISSIONS.TICKET_CATALOG.MANAGE)
	const deleteDialogRef = useRef<ModalRef>(null)

	const { data, isLoading } = useTicketFullCatalog(true)
	const deleteArea = useDeleteTicketArea()
	const deleteCategory = useDeleteTicketCategory()
	const deleteTemplate = useDeleteTicketTemplate()

	const [subTab, setSubTab] = useState<CatalogSubTab>('tree')
	const [selectedAreaId, setSelectedAreaId] = useState('')

	const [areaModalOpen, setAreaModalOpen] = useState(false)
	const [editingArea, setEditingArea] = useState<TicketAreaDto | null>(null)

	const [categoryModalOpen, setCategoryModalOpen] = useState(false)
	const [editingCategory, setEditingCategory] = useState<TicketCategoryDto | null>(null)

	const [templateModalOpen, setTemplateModalOpen] = useState(false)
	const [editingTemplate, setEditingTemplate] = useState<TicketTemplateDto | null>(null)
	const [defaultTemplateCategoryId, setDefaultTemplateCategoryId] = useState('')

	const [deleteTarget, setDeleteTarget] = useState<DeleteCatalogTarget | null>(null)

	const areas = data?.areas ?? []
	const routingRules = data?.routingRules ?? []
	const activeArea = areas.find(a => a.id === selectedAreaId) ?? areas[0] ?? null

	const openCreateArea = useCallback(() => {
		setEditingArea(null)
		setAreaModalOpen(true)
	}, [])

	const openEditArea = useCallback((area: TicketAreaDto) => {
		setEditingArea(area)
		setAreaModalOpen(true)
	}, [])

	const openCreateCategory = useCallback(() => {
		setEditingCategory(null)
		setCategoryModalOpen(true)
	}, [])

	const openEditCategory = useCallback((category: TicketCategoryDto) => {
		setEditingCategory(category)
		setCategoryModalOpen(true)
	}, [])

	const openCreateTemplate = useCallback((categoryId: string) => {
		setEditingTemplate(null)
		setDefaultTemplateCategoryId(categoryId)
		setTemplateModalOpen(true)
	}, [])

	const openEditTemplate = useCallback((template: TicketTemplateDto, categoryId: string) => {
		setEditingTemplate(template)
		setDefaultTemplateCategoryId(categoryId)
		setTemplateModalOpen(true)
	}, [])

	const requestDelete = useCallback((target: DeleteCatalogTarget) => {
		setDeleteTarget(target)
		deleteDialogRef.current?.handleOpen()
	}, [])

	const cancelDelete = useCallback(() => {
		deleteDialogRef.current?.handleClose()
		setDeleteTarget(null)
	}, [])

	const handleConfirmDelete = useCallback(async () => {
		if (!deleteTarget) return
		const target = deleteTarget
		deleteDialogRef.current?.handleClose()
		setDeleteTarget(null)
		try {
			if (target.kind === 'area') await deleteArea.mutateAsync(target.id)
			if (target.kind === 'category') await deleteCategory.mutateAsync(target.id)
			if (target.kind === 'template') await deleteTemplate.mutateAsync(target.id)
		} catch {
			// Notificado por el hook
		}
	}, [deleteTarget, deleteArea, deleteCategory, deleteTemplate])

	return {
		canManage,
		isLoading,
		areas,
		routingRules,
		activeArea,
		subTab,
		setSubTab,
		setSelectedAreaId,
		areaModalOpen,
		setAreaModalOpen,
		editingArea,
		openCreateArea,
		openEditArea,
		categoryModalOpen,
		setCategoryModalOpen,
		editingCategory,
		openCreateCategory,
		openEditCategory,
		templateModalOpen,
		setTemplateModalOpen,
		editingTemplate,
		defaultTemplateCategoryId,
		openCreateTemplate,
		openEditTemplate,
		deleteDialogRef,
		deleteTarget,
		requestDelete,
		cancelDelete,
		handleConfirmDelete
	}
}
