import { memo } from 'react'
import type {
	TicketAreaDto,
	TicketRoutingRuleDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { useTicketRoutingRules } from './model/useTicketRoutingRules'
import { RoutingRuleFormBody } from './ui/RoutingRuleFormBody'
import { RoutingRulesTableCard } from './ui/RoutingRulesTableCard'
import { RoutingSimulatorCard } from './ui/RoutingSimulatorCard'

interface TicketRoutingRulesPanelProps {
	areas: TicketAreaDto[]
	routingRules: TicketRoutingRuleDto[]
	canManage: boolean
}

export const TicketRoutingRulesPanel = memo(
	({ areas, routingRules, canManage }: TicketRoutingRulesPanelProps) => {
		const {
			canReadLocations,
			deleteDialogRef,
			simTemplateId,
			setSimTemplateId,
			simLocationId,
			setSimLocationId,
			simResult,
			isSimulating,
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
		} = useTicketRoutingRules()

		return (
			<div className="space-y-5">
				<RoutingSimulatorCard
					areas={areas}
					simTemplateId={simTemplateId}
					onTemplateChange={setSimTemplateId}
					simLocationId={simLocationId}
					onLocationChange={setSimLocationId}
					canReadLocations={canReadLocations}
					isSimulating={isSimulating}
					simResult={simResult}
					onSimulate={handleSimulate}
				/>

				<RoutingRulesTableCard
					routingRules={routingRules}
					canManage={canManage}
					onCreateRule={openCreateRule}
					onEditRule={openEditRule}
					onDeleteRule={requestDeleteRule}
				/>

				<Dialog
					open={ruleModalOpen}
					onOpenChange={open => {
						if (!open) setRuleModalOpen(false)
					}}
					ariaLabel={editingRule ? 'Editar regla' : 'Nueva regla'}
					size="lg"
				>
					{ruleModalOpen && (
						<RoutingRuleFormBody
							key={editingRule?.id ?? 'new-rule'}
							rule={editingRule}
							areas={areas}
							onClose={closeRuleModal}
						/>
					)}
				</Dialog>

				<Dialog ref={deleteDialogRef} ariaLabel="Confirmar eliminación de regla" size="sm">
					<ConfirmationModal
						title="Eliminar regla de enrutamiento"
						onCancel={cancelDeleteRule}
						onConfirm={handleConfirmDelete}
						description="¿Estás seguro de eliminar esta regla de enrutamiento?"
					/>
				</Dialog>
			</div>
		)
	}
)

TicketRoutingRulesPanel.displayName = 'TicketRoutingRulesPanel'
