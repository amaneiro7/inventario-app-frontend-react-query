import { memo } from 'react'
import { CheckSquare } from 'lucide-react'
import type { TicketChecklistItemDto } from '@/entities/ticket/domain/ticket.types'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'
import { Card, CardContent } from '@/shared/ui/Card'

interface TicketConsoleChecklistCardProps {
	items: TicketChecklistItemDto[]
	disabled: boolean
	onToggle: (itemId: string, isCompleted: boolean) => void
}

/**
 * Checklist operativa interactiva asociada al ticket.
 */
export const TicketConsoleChecklistCard = memo(
	({ items, disabled, onToggle }: TicketConsoleChecklistCardProps) => {
		if (items.length === 0) return null

		const completedCount = items.filter(item => item.isCompleted).length

		return (
			<Card>
				<CardContent className="space-y-3 p-6">
					<div className="flex items-center justify-between gap-2">
						<h3 className="text-foreground flex items-center gap-1.5 text-sm font-semibold">
							<CheckSquare className="h-4 w-4" aria-hidden="true" />
							Checklist operativa
						</h3>
						<Badge variant="neutral" size="sm">
							{completedCount} / {items.length}
						</Badge>
					</div>
					<ul className="space-y-2">
						{items.map(item => (
							<li key={item.id}>
								<label className="border-border hover:bg-muted/40 flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs">
									<input
										type="checkbox"
										checked={item.isCompleted}
										disabled={disabled}
										onChange={event => onToggle(item.id, event.target.checked)}
										className="accent-azul h-4 w-4 rounded"
									/>
									<span
										className={cn(
											item.isCompleted &&
												'text-muted-foreground line-through'
										)}
									>
										{item.label}
									</span>
								</label>
							</li>
						))}
					</ul>
				</CardContent>
			</Card>
		)
	}
)

TicketConsoleChecklistCard.displayName = 'TicketConsoleChecklistCard'
