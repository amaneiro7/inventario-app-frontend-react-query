import { Edit3, Plus, Trash2 } from 'lucide-react'
import type { TicketRoutingRuleDto } from '@/entities/ticket/domain/ticketCatalog.types'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card'
import {
	describeRoutingScope,
	describeRoutingTarget
} from '../utils/describeRoutingRule'

interface RoutingRulesTableCardProps {
	routingRules: TicketRoutingRuleDto[]
	canManage: boolean
	onCreateRule: () => void
	onEditRule: (rule: TicketRoutingRuleDto) => void
	onDeleteRule: (rule: TicketRoutingRuleDto) => void
}

/**
 * Tabla de reglas de enrutamiento regional con acciones de creación, edición y borrado.
 */
export const RoutingRulesTableCard = ({
	routingRules,
	canManage,
	onCreateRule,
	onEditRule,
	onDeleteRule
}: RoutingRulesTableCardProps) => {
	return (
		<Card>
			<CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
				<CardTitle className="text-base">
					Reglas de Enrutamiento Regional ({routingRules.length})
				</CardTitle>
				{canManage && (
					<Button
						type="button"
						color="orange"
						size="content"
						buttonSize="small"
						text="Nueva regla"
						onClick={onCreateRule}
						icon={<Plus className="h-3.5 w-3.5" aria-hidden />}
					/>
				)}
			</CardHeader>
			<CardContent>
				<div className="border-border overflow-x-auto rounded-lg border">
					<table className="w-full min-w-[700px] text-left text-xs">
						<thead className="bg-muted/60 text-muted-foreground uppercase">
							<tr>
								<th className="px-3 py-2.5 font-semibold">
									Área / Categoría / Plantilla
								</th>
								<th className="px-3 py-2.5 font-semibold">Alcance</th>
								<th className="px-3 py-2.5 font-semibold">Unidad destino</th>
								<th className="px-3 py-2.5 font-semibold">Orden</th>
								<th className="px-3 py-2.5 font-semibold">Estado</th>
								{canManage && (
									<th className="px-3 py-2.5 text-right font-semibold">
										Acciones
									</th>
								)}
							</tr>
						</thead>
						<tbody className="divide-border divide-y">
							{routingRules.length === 0 ? (
								<tr>
									<td
										colSpan={canManage ? 6 : 5}
										className="text-muted-foreground px-4 py-8 text-center"
									>
										No hay reglas de enrutamiento configuradas.
									</td>
								</tr>
							) : (
								routingRules.map(rule => (
									<tr key={rule.id}>
										<td className="px-3 py-2.5 font-medium">
											{describeRoutingTarget(rule)}
										</td>
										<td className="px-3 py-2.5">
											{describeRoutingScope(rule)}
										</td>
										<td className="px-3 py-2.5 font-semibold">
											{rule.targetUnidad?.name ?? rule.targetUnidadId}
										</td>
										<td className="px-3 py-2.5 font-mono">
											{rule.priorityOrder ?? 0}
										</td>
										<td className="px-3 py-2.5">
											<Badge
												variant={
													rule.isActive !== false
														? 'success-soft'
														: 'neutral'
												}
												size="sm"
											>
												{rule.isActive !== false ? 'Activa' : 'Inactiva'}
											</Badge>
										</td>
										{canManage && (
											<td className="px-3 py-2.5 text-right">
												<div className="inline-flex items-center gap-1">
													<button
														type="button"
														aria-label="Editar regla"
														onClick={() => onEditRule(rule)}
														className="text-muted-foreground hover:bg-muted hover:text-foreground rounded p-1"
													>
														<Edit3
															className="h-3.5 w-3.5"
															aria-hidden="true"
														/>
													</button>
													<button
														type="button"
														aria-label="Eliminar regla"
														onClick={() => onDeleteRule(rule)}
														className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded p-1"
													>
														<Trash2
															className="h-3.5 w-3.5"
															aria-hidden="true"
														/>
													</button>
												</div>
											</td>
										)}
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>
			</CardContent>
		</Card>
	)
}
