import { useCallback, useMemo, useRef, useState } from 'react'
import type { DeviceImportPreviewDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import {
	filterPreviewItems,
	isRowApplicable,
	type ActionFilter
} from './confirmApplyHelpers'

export const CONFIRM_APPLY_PAGE_SIZE = 50

interface UseConfirmApplyStepProps {
	preview: DeviceImportPreviewDto
	selectedRowNumbers: Set<number>
}

export function useConfirmApplyStep({ preview, selectedRowNumbers }: UseConfirmApplyStepProps) {
	const confirmDialogRef = useRef<ModalRef>(null)
	const [actionFilter, setActionFilter] = useState<ActionFilter>('ALL')
	const [searchTerm, setSearchTerm] = useState('')
	const [page, setPage] = useState(1)
	const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({})

	const applicableItems = useMemo(() => preview.items.filter(isRowApplicable), [preview.items])

	const filteredItems = useMemo(
		() => filterPreviewItems(preview.items, actionFilter, searchTerm),
		[preview.items, actionFilter, searchTerm]
	)

	const totalPages = Math.max(1, Math.ceil(filteredItems.length / CONFIRM_APPLY_PAGE_SIZE))
	const safePage = Math.min(page, totalPages)
	const paginatedItems = useMemo(() => {
		const start = (safePage - 1) * CONFIRM_APPLY_PAGE_SIZE
		return filteredItems.slice(start, start + CONFIRM_APPLY_PAGE_SIZE)
	}, [filteredItems, safePage])

	const allApplicableSelected =
		applicableItems.length > 0 && selectedRowNumbers.size === applicableItems.length

	const filterOptions = useMemo<Array<{ key: ActionFilter; label: string; count: number }>>(
		() => [
			{ key: 'ALL', label: 'Todas', count: preview.summary.totalRows },
			{ key: 'CREATE', label: 'Crear', count: preview.summary.toCreate },
			{ key: 'UPDATE', label: 'Actualizar', count: preview.summary.toUpdate },
			{ key: 'UNCHANGED', label: 'Sin cambios', count: preview.summary.unchanged },
			{
				key: 'NEEDS_REVIEW',
				label: 'Requiere revisión',
				count: preview.summary.needsReview
			}
		],
		[preview.summary]
	)

	const handleActionFilterChange = useCallback((nextFilter: ActionFilter) => {
		setActionFilter(nextFilter)
		setPage(1)
	}, [])

	const handleSearchChange = useCallback((value: string) => {
		setSearchTerm(value)
		setPage(1)
	}, [])

	const toggleExpand = useCallback((rowNumber: number) => {
		setExpandedRows(prev => ({ ...prev, [rowNumber]: !prev[rowNumber] }))
	}, [])

	const openConfirmDialog = useCallback(() => {
		confirmDialogRef.current?.handleOpen()
	}, [])

	const closeConfirmDialog = useCallback(() => {
		confirmDialogRef.current?.handleClose()
	}, [])

	return {
		confirmDialogRef,
		actionFilter,
		searchTerm,
		safePage,
		totalPages,
		pageSize: CONFIRM_APPLY_PAGE_SIZE,
		applicableItems,
		filteredItems,
		paginatedItems,
		allApplicableSelected,
		expandedRows,
		filterOptions,
		setPage,
		handleActionFilterChange,
		handleSearchChange,
		toggleExpand,
		openConfirmDialog,
		closeConfirmDialog
	}
}
