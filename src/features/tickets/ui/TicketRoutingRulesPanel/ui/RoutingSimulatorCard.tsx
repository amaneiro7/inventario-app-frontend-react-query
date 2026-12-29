import { lazy, Suspense } from 'react'
import { Play } from 'lucide-react'
import { TICKET_ROUTING_MODE_LABELS } from '@/entities/ticket/domain/ticket.enums'
import type {
	TicketAreaDto,
	TicketRoutingPreviewResultDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'

const LocationCombobox = lazy(() =>
	import('@/entities/locations/locations/infra/ui/LocationComboBox').then(m => ({
		default: m.LocationCombobox
	}))
)

interface RoutingSimulatorCardProps {
	areas: TicketAreaDto[]
	simTemplateId: string
	onTemplateChange: (value: string) => void
	simLocationId: string
	onLocationChange: (value: string) => void
	canReadLocations: boolean
	isSimulating: boolean
	simResult: TicketRoutingPreviewResultDto | null
	onSimulate: (event: React.FormEvent) => void
}

/**
 * Tarjeta del simulador de enrutamiento para previsualizar la unidad destino
 * según una plantilla y una ubicación opcional.
 */
export const RoutingSimulatorCard = ({
	areas,
	simTemplateId,
	onTemplateChange,
	simLocationId,
	onLocationChange,
	canReadLocations,
	isSimulating,
	simResult,
	onSimulate
}: RoutingSimulatorCardProps) => {
	return (
		<Card>
			<CardHeader className="pb-3">
				<CardTitle className="text-base">Simulador de Enrutamiento</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4">
				<form
					onSubmit={onSimulate}
					className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_1fr_auto]"
				>
					<div className="space-y-1">
						<label
							htmlFor="sim-template"
							className="text-muted-foreground block text-xs font-medium"
						>
							Plantilla
						</label>
						<select
							id="sim-template"
							value={simTemplateId}
							onChange={event => onTemplateChange(event.target.value)}
							className="border-border bg-background h-9 w-full rounded-lg border px-2.5 text-xs"
						>
							<option value="">Seleccionar plantilla...</option>
							{areas.map(area =>
								(area.categories ?? []).map(cat => (
									<optgroup key={cat.id} label={`${area.name} — ${cat.name}`}>
										{(cat.templates ?? []).map(tpl => (
											<option key={tpl.id} value={tpl.id}>
												{tpl.name}
											</option>
										))}
									</optgroup>
								))
							)}
						</select>
					</div>

					{canReadLocations ? (
						<Suspense fallback={<InputFallback />}>
							<LocationCombobox
								method="search"
								name="simLocationId"
								label="Ubicación (opcional)"
								value={simLocationId}
								handleChange={(_n, val) => onLocationChange(String(val ?? ''))}
							/>
						</Suspense>
					) : (
						<div />
					)}

					<Button
						type="submit"
						color="blue"
						size="content"
						buttonSize="small"
						text={isSimulating ? 'Simulando...' : 'Simular ruta'}
						disabled={!simTemplateId || isSimulating}
						icon={
							isSimulating ? (
								<CircleSpinningIcon width={14} />
							) : (
								<Play className="h-3.5 w-3.5" aria-hidden />
							)
						}
					/>
				</form>

				{simResult && (
					<div className="border-border bg-muted/30 flex flex-wrap items-center gap-3 rounded-lg border p-3.5 text-xs">
						<Badge variant={simResult.matched ? 'success-soft' : 'warning-soft'} size="sm">
							{simResult.matched ? 'Coincidencia encontrada' : 'Sin coincidencia'}
						</Badge>
						{simResult.routingMode && (
							<span>
								Modo:{' '}
								<strong>
									{TICKET_ROUTING_MODE_LABELS[simResult.routingMode] ??
										simResult.routingMode}
								</strong>
							</span>
						)}
						<span>
							Destino:{' '}
							<strong>
								{simResult.targetUnidadName ??
									simResult.targetUnidadId ??
									'Sin unidad'}
							</strong>
						</span>
						{simResult.reason && (
							<span className="text-muted-foreground">{simResult.reason}</span>
						)}
					</div>
				)}
			</CardContent>
		</Card>
	)
}
