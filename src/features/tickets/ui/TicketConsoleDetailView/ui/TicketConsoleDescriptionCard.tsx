import { memo } from 'react'
import { Card, CardContent } from '@/shared/ui/Card'
import { formatCustomValue } from '../utils/formatCustomValue'

interface TicketConsoleDescriptionCardProps {
	description: string
	customFields: Record<string, unknown> | null | undefined
	resolutionSummary?: string | null
}

/**
 * Tarjeta con la descripción del ticket, campos personalizados y resumen de resolución.
 */
export const TicketConsoleDescriptionCard = memo(
	({ description, customFields, resolutionSummary }: TicketConsoleDescriptionCardProps) => {
		const customEntries = Object.entries(customFields ?? {}).filter(
			([, v]) => v !== undefined && v !== null && v !== ''
		)

		return (
			<Card>
				<CardContent className="space-y-4 p-6">
					<div className="space-y-1.5">
						<h3 className="text-foreground text-sm font-semibold">Descripción</h3>
						<p className="text-foreground text-sm whitespace-pre-wrap">{description}</p>
					</div>

					{customEntries.length > 0 && (
						<div className="border-border space-y-2 border-t pt-4">
							<h4 className="text-muted-foreground text-xs font-semibold uppercase">
								Campos personalizados
							</h4>
							<dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
								{customEntries.map(([key, val]) => (
									<div key={key}>
										<dt className="text-muted-foreground">{key}</dt>
										<dd className="text-foreground font-medium">
											{formatCustomValue(val)}
										</dd>
									</div>
								))}
							</dl>
						</div>
					)}

					{resolutionSummary && (
						<div className="border-emerald-500/35 bg-emerald-500/10 space-y-1 rounded-lg border p-4 text-xs">
							<p className="font-semibold text-emerald-800 dark:text-emerald-300">
								Resumen de resolución
							</p>
							<p className="text-foreground whitespace-pre-wrap">
								{resolutionSummary}
							</p>
						</div>
					)}
				</CardContent>
			</Card>
		)
	}
)

TicketConsoleDescriptionCard.displayName = 'TicketConsoleDescriptionCard'
