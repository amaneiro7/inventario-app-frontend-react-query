import { memo } from 'react'
import { ArrowLeft, XCircle } from 'lucide-react'
import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { Loading } from '@/shared/ui/Loading'
import { TicketCsatCard } from '../TicketCsatCard'
import { useTicketPortalDetail } from './model/useTicketPortalDetail'
import { PortalDetailConversationCard } from './ui/PortalDetailConversationCard'
import { PortalDetailHeaderCard } from './ui/PortalDetailHeaderCard'
import { PortalDetailSidebar } from './ui/PortalDetailSidebar'
import { PortalDetailStatusBanners } from './ui/PortalDetailStatusBanners'

interface TicketPortalDetailViewProps {
	ticketId: string
	onBack: () => void
}

export const TicketPortalDetailView = memo(({ ticketId, onBack }: TicketPortalDetailViewProps) => {
	const {
		ticket,
		isLoading,
		isError,
		isClosedOrCancelled,
		publicComments,
		customFieldEntries,
		commentBody,
		setCommentBody,
		isAddingComment,
		handleCommentSubmit,
		isClosing,
		handleConfirmClose,
		showReopenForm,
		setShowReopenForm,
		reopenReason,
		setReopenReason,
		isReopening,
		handleReopenSubmit,
		isResuming,
		handleResume,
		showCancelForm,
		setShowCancelForm,
		cancelReason,
		setCancelReason,
		isCancelling,
		handleCancelSubmit
	} = useTicketPortalDetail(ticketId)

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
						No se pudo cargar el detalle de la solicitud.
					</p>
					<Button
						type="button"
						color="gray"
						size="content"
						buttonSize="small"
						text="Volver a mis solicitudes"
						onClick={onBack}
						icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
					/>
				</CardContent>
			</Card>
		)
	}

	return (
		<div className="space-y-5">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<button
					type="button"
					onClick={onBack}
					className="text-azul dark:text-azul-300 inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
				>
					<ArrowLeft className="h-4 w-4" aria-hidden="true" />
					Volver a mis solicitudes
				</button>

				{(ticket.status === TicketStatusEnum.OPEN ||
					ticket.status === TicketStatusEnum.PENDING_APPROVAL) && (
					<button
						type="button"
						onClick={() => setShowCancelForm(prev => !prev)}
						className="text-destructive inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
					>
						<XCircle className="h-3.5 w-3.5" aria-hidden="true" />
						Cancelar solicitud
					</button>
				)}
			</div>

			<PortalDetailStatusBanners
				ticket={ticket}
				showCancelForm={showCancelForm}
				cancelReason={cancelReason}
				onCancelReasonChange={setCancelReason}
				onCloseCancelForm={() => setShowCancelForm(false)}
				onCancelSubmit={handleCancelSubmit}
				isCancelling={isCancelling}
				showReopenForm={showReopenForm}
				onOpenReopenForm={() => setShowReopenForm(true)}
				onCloseReopenForm={() => setShowReopenForm(false)}
				reopenReason={reopenReason}
				onReopenReasonChange={setReopenReason}
				onConfirmClose={handleConfirmClose}
				isClosing={isClosing}
				onReopenSubmit={handleReopenSubmit}
				isReopening={isReopening}
				onResume={handleResume}
				isResuming={isResuming}
			/>

			<PortalDetailHeaderCard ticket={ticket} />

			<TicketCsatCard ticket={ticket} />

			<div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
				<PortalDetailConversationCard
					description={ticket.description}
					customFieldEntries={customFieldEntries}
					publicComments={publicComments}
					isClosedOrCancelled={isClosedOrCancelled}
					commentBody={commentBody}
					onCommentBodyChange={setCommentBody}
					onCommentSubmit={handleCommentSubmit}
					isAddingComment={isAddingComment}
				/>

				<PortalDetailSidebar
					ticketId={ticket.id}
					attachments={ticket.attachments}
					activities={ticket.activities}
					canUpload={!isClosedOrCancelled}
				/>
			</div>
		</div>
	)
})

TicketPortalDetailView.displayName = 'TicketPortalDetailView'
