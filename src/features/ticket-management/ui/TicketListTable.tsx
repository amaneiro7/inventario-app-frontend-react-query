import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import {
	formatTicketDate,
	resolveTicketPriorityVariant,
	resolveTicketStatusVariant
} from '../model/ticketMapper'
import { type TicketRecord } from '../model/ticketTypes'

interface TicketListTableProps {
	tickets: TicketRecord[]
	isLoading: boolean
	onSelectTicket: (ticket: TicketRecord) => void
}

export function TicketListTable({ tickets, isLoading, onSelectTicket }: TicketListTableProps) {
	return (
		<TablePageWrapper>
			<div className="border-border/70 bg-card w-full overflow-x-auto rounded-xl border shadow-xs">
				<Table className="w-full">
					<TableHeader>
						<TableRow>
							<TableHead size="xSmall">Caso</TableHead>
							<TableHead size="large">Solicitante / Zona</TableHead>
							<TableHead size="large">Grupo / Asignado</TableHead>
							<TableHead size="small">Prioridad</TableHead>
							<TableHead size="small">Estatus</TableHead>
							<TableHead size="medium">Fecha límite</TableHead>
							<TableHead size="small" stickyRight className="text-right">
								Acciones
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isLoading ? (
							Array.from({ length: 4 }).map((_, rowIndex) => (
								<TableRow key={`ticket-skeleton-${rowIndex}`}>
									{Array.from({ length: 7 }).map((__, colIndex) => (
										<TableCell
											key={`ticket-skeleton-${rowIndex}-${colIndex}`}
											size="auto"
										>
											<div className="bg-muted h-3.5 w-3/4 animate-pulse rounded" />
										</TableCell>
									))}
								</TableRow>
							))
						) : tickets.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={7}
									size="auto"
									className="text-muted-foreground h-20 text-center"
								>
									No hay tickets que coincidan con los filtros aplicados.
								</TableCell>
							</TableRow>
						) : (
							tickets.map(ticket => (
								<TableRow key={ticket.id}>
									<TableCell size="xSmall" className="font-mono font-semibold">
										#{ticket.id}
									</TableCell>
									<TableCell size="large" className="py-1.5 whitespace-normal">
										<div className="font-medium">{ticket.requesterName}</div>
										<div className="text-muted-foreground text-[11px]">
											{ticket.locationZone}
										</div>
									</TableCell>
									<TableCell size="large" className="py-1.5 whitespace-normal">
										<div className="text-xs font-medium">
											{ticket.groupName}
										</div>
										<div className="text-muted-foreground text-[11px]">
											{ticket.assignedToName}
										</div>
									</TableCell>
									<TableCell size="small">
										<Badge
											variant={resolveTicketPriorityVariant(ticket.priority)}
											size="sm"
										>
											{ticket.priority}
										</Badge>
									</TableCell>
									<TableCell size="small">
										<div className="flex flex-wrap items-center gap-1">
											<Badge
												variant={resolveTicketStatusVariant(ticket.status)}
												size="sm"
											>
												{ticket.status}
											</Badge>
											{ticket.isOverdue && (
												<Badge variant="danger-soft" size="sm">
													Vencido
												</Badge>
											)}
										</div>
									</TableCell>
									<TableCell size="medium">
										{formatTicketDate(ticket.dueAt)}
									</TableCell>
									<TableCell
										size="small"
										align="right"
										stickyRight
										className="pe-2"
									>
										<Button
											type="button"
											color="blanco"
											size="content"
											buttonSize="small"
											text="Ver detalle"
											aria-label={`Ver detalle del ticket ${ticket.id}`}
											onClick={() => onSelectTicket(ticket)}
										/>
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</div>
		</TablePageWrapper>
	)
}
