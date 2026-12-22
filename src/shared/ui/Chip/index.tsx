import { memo } from 'react'
import { Badge } from '@/shared/ui/Badge'

interface ChipProps {
	label: string
	onDelete?: () => void
	removeLabel?: string
}

export const Chip = memo(function Chip({ label, onDelete, removeLabel }: ChipProps) {
	return (
		<Badge
			variant="neutral"
			size="lg"
			onRemove={onDelete}
			removeLabel={removeLabel ?? `Eliminar ${label}`}
			className="mr-2 mb-2"
		>
			{label}
		</Badge>
	)
})

Chip.displayName = 'Chip'
