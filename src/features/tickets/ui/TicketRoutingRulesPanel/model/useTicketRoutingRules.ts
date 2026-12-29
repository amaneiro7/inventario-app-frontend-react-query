import { useRef, useState } from 'react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import type {
	TicketRoutingPreviewResultDto,
	TicketRoutingRuleDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import {
	useDeleteTicketRoutingRule,
	usePreviewTicketRouting
} from '@/entities/ticket/infra/useTicketCatalogQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import type { ModalRef } from '@/shared/ui/Modal/Modal'

/**
 * Gestiona el estado del simulador de rutas y los modales de creación,
 * edición y eliminación de reglas de enrutamiento regional.
 */
export const useTicketRoutingRules = () => {
	const { hasPermission } = usePermissionCheck()
	const canReadLocations = hasPermission(PERMISSIONS.LOCATIONS.READ_LIST)
	const deleteDialogRef = useRef<ModalRef>(null)

	const [simTemplateId, setSimTemplateId] = useState('')
	const [simLocationId, setSimLocationId] = useState('')
	const [simResult, setSimResult] = useState<TicketRoutingPreviewResultDto | null>(null)

	const [ruleModalOpen, setRuleModalOpen] = useState(false)
	const [editingRule, setEditingRule] = useState<TicketRoutingRuleDto | null>(null)
	const [ruleToDelete, setRuleToDelete] = useState<TicketRoutingRuleDto | null>(null)

	const previewMutation = usePreviewTicketRouting()
	const deleteMutation = useDeleteTicketRoutingRule()

	const handleSimulate = async (event: React.FormEvent) => {
		event.preventDefault()
		if (!simTemplateId) return
		try {
			const result = await previewMutation.mutateAsync({
				templateId: simTemplateId,
				locationId: simLocationId || undefined
			})
			setSimResult(result)
		} catch {
			setSimResult(null)
		}
	}

	const openCreateRule = () => {
		setEditingRule(null)
		setRuleModalOpen(true)
	}

	const openEditRule = (rule: TicketRoutingRuleDto) => {
		setEditingRule(rule)
		setRuleModalOpen(true)
	}

	const closeRuleModal = () => {
		setRuleModalOpen(false)
	}

	const requestDeleteRule = (rule: TicketRoutingRuleDto) => {
		setRuleToDelete(rule)
		deleteDialogRef.current?.handleOpen()
	}

	const cancelDeleteRule = () => {
		deleteDialogRef.current?.handleClose()
		setRuleToDelete(null)
	}

	const handleConfirmDelete = async () => {
		if (!ruleToDelete) return
		const id = ruleToDelete.id
		deleteDialogRef.current?.handleClose()
		setRuleToDelete(null)
		try {
			await deleteMutation.mutateAsync(id)
		} catch {
			// Notificado por el hook
		}
	}

	return {
		canReadLocations,
		deleteDialogRef,
		simTemplateId,
		setSimTemplateId,
		simLocationId,
		setSimLocationId,
		simResult,
		isSimulating: previewMutation.isPending,
		handleSimulate,
		ruleModalOpen,
		setRuleModalOpen,
		editingRule,
		openCreateRule,
		openEditRule,
		closeRuleModal,
		requestDeleteRule,
		cancelDeleteRule,
		handleConfirmDelete
	}
}
