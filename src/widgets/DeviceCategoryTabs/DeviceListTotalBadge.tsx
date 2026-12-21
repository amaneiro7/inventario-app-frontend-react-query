import { Badge } from '@/shared/ui/Badge'

interface DeviceListTotalBadgeProps {
	total?: number
	isLoading?: boolean
}

/**
 * Muestra un badge con el total de registros de la categoría o un skeleton mientras carga.
 */
export function DeviceListTotalBadge({ total, isLoading }: DeviceListTotalBadgeProps) {
	if (isLoading && total === undefined) {
		return (
			<span
				aria-label="Cargando total de registros"
				className="bg-muted inline-block h-5 w-20 animate-pulse rounded-full"
			/>
		)
	}

	if (total === undefined) return null

	return (
		<Badge variant="neutral" size="sm">
			{total} {total === 1 ? 'registro' : 'registros'}
		</Badge>
	)
}
