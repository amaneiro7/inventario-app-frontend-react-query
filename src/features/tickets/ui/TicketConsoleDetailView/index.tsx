import { memo } from 'react'
import { ArrowLeft } from 'lucide-react'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { Loading } from '@/shared/ui/Loading'
import { TicketActionModals } from '../TicketActionModals'
import { TicketCsatCard } from '../TicketCsatCard'
import { useTicketConsoleDetail } from './model/useTicketConsoleDetail'
import { useTicketConsolePermissions } from './model/useTicketConsolePermissions'
import { TicketConsoleAlerts } from './ui/TicketConsoleAlerts'
import { TicketConsoleChecklistCard } from './ui/TicketConsoleChecklistCard'
import { TicketConsoleCommentsCard } from './ui/TicketConsoleCommentsCard'
import { TicketConsoleDescriptionCard } from './ui/TicketConsoleDescriptionCard'
import { TicketConsoleHeaderCard } from './ui/TicketConsoleHeaderCard'
import { TicketConsoleSidebar } from './ui/TicketConsoleSidebar'

interface TicketConsoleDetailViewProps {
	ticketId: string
	onBack: () => void
	onOpenTicket: (id: string) => void
}

export const TicketConsoleDetailView = memo(
	({ ticketId, onBack, onOpenTicket }: TicketConsoleDetailViewProps) => {
		const initialPermissions = useTicketConsolePermissions(null)
		const {
			ticket,
			isLoading,
			isError,
			isFetching,
			activeAction,
			setActiveAction,
			commentBody,
			setCommentBody,
			isInternalComment,
			setIsInternalComment,
			conflictAlert,
			forbiddenClaimAlert,
			isClaiming,
			isResuming,
			isClosing,
			isUpdatingPriority,
			isAddingComment,
			isTogglingChecklist,
			handleActionError,
			handleRefetch,
			handleClaim,
			handleResume,
			handleCloseTicket,
			handlePriorityChange,
			handleCommentSubmit,
			handleToggleChecklist
		} = useTicketConsoleDetail(ticketId, initialPermissions.canCommentInternal)

		const permissions = useTicketConsolePermissions(ticket)

		if (isLoading) {
			return (
				<div className="py-12">
					<Loading />
				</div>
			)
		}

		if (isError || !ticket) {
			return (
				<Card>
					<CardContent className="space-y-4 p-6 text-center">
						<p className="text-muted-foreground text-sm">
							No se pudo cargar el detalle del ticket.
						</p>
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Volver al listado"
							onClick={onBack}
							icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
						/>
					</CardContent>
				</Card>
			)
		}

		return (
			<div className="space-y-5">
				<TicketConsoleAlerts
					isFetching={isFetching}
					conflictAlert={conflictAlert}
					forbiddenClaimAlert={forbiddenClaimAlert}
					onBack={onBack}
					onRefetch={handleRefetch}
				/>

				<TicketConsoleHeaderCard
					ticket={ticket}
					permissions={permissions}
					isClaiming={isClaiming}
					isResuming={isResuming}
					isClosing={isClosing}
					isUpdatingPriority={isUpdatingPriority}
					onClaim={() => void handleClaim()}
					onResume={() => void handleResume()}
					onCloseTicket={() => void handleCloseTicket()}
					onPriorityChange={priority => void handlePriorityChange(priority)}
					onOpenAction={setActiveAction}
					onOpenTicket={onOpenTicket}
				/>

				<div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
					<div className="space-y-5 lg:col-span-2">
						<TicketConsoleDescriptionCard
							description={ticket.description}
							customFields={ticket.customFields}
							resolutionSummary={ticket.resolutionSummary}
						/>

						<TicketConsoleChecklistCard
							items={ticket.checklist}
							disabled={
								!permissions.canPauseOrChecklist ||
								permissions.isTerminal ||
								isTogglingChecklist
							}
							onToggle={handleToggleChecklist}
						/>

						<TicketConsoleCommentsCard
							comments={ticket.comments}
							isTerminal={permissions.isTerminal}
							canCommentInternal={permissions.canCommentInternal}
							commentBody={commentBody}
							isInternalComment={isInternalComment}
							isSubmitting={isAddingComment}
							onCommentBodyChange={setCommentBody}
							onInternalChange={setIsInternalComment}
							onSubmit={handleCommentSubmit}
						/>

						{ticket.csatRating !== null && ticket.csatRating !== undefined && (
							<TicketCsatCard ticket={ticket} />
						)}
					</div>

					<TicketConsoleSidebar ticket={ticket} isTerminal={permissions.isTerminal} />
				</div>

				<TicketActionModals
					ticket={ticket}
					activeAction={activeAction}
					onClose={() => setActiveAction(null)}
					onCloned={clonedId => onOpenTicket(clonedId)}
					onError={error => handleActionError(error)}
				/>
			</div>
		)
	}
)

TicketConsoleDetailView.displayName = 'TicketConsoleDetailView'
