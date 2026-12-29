import { memo } from 'react'
import { AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import Button from '@/shared/ui/Button'

interface TicketConsoleAlertsProps {
	isFetching: boolean
	conflictAlert: string | null
	forbiddenClaimAlert: string | null
	onBack: () => void
	onRefetch: () => void
}

/**
 * Barra superior de navegación/recarga y alertas de conflicto o permiso en consola.
 */
export const TicketConsoleAlerts = memo(
	({
		isFetching,
		conflictAlert,
		forbiddenClaimAlert,
		onBack,
		onRefetch
	}: TicketConsoleAlertsProps) => {
		return (
			<>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<button
						type="button"
						onClick={onBack}
						className="text-azul dark:text-azul-300 inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
					>
						<ArrowLeft className="h-4 w-4" aria-hidden="true" />
						Volver al listado
					</button>

					<button
						type="button"
						disabled={isFetching}
						onClick={onRefetch}
						className="border-border bg-card hover:bg-muted inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
					>
						<RefreshCw
							className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')}
							aria-hidden="true"
						/>
						Recargar
					</button>
				</div>

				{conflictAlert && (
					<div
						role="alert"
						className="border-amber-500/45 bg-amber-500/10 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-xs text-amber-900 dark:text-amber-200"
					>
						<div className="flex items-start gap-2.5">
							<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
							<span>{conflictAlert}</span>
						</div>
						<Button
							type="button"
							color="orange"
							size="content"
							buttonSize="small"
							text="Recargar ticket"
							onClick={onRefetch}
						/>
					</div>
				)}

				{forbiddenClaimAlert && (
					<div
						role="alert"
						className="border-destructive/40 bg-destructive/10 text-destructive flex items-start gap-2.5 rounded-xl border p-4 text-xs"
					>
						<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
						<span>{forbiddenClaimAlert}</span>
					</div>
				)}
			</>
		)
	}
)

TicketConsoleAlerts.displayName = 'TicketConsoleAlerts'
