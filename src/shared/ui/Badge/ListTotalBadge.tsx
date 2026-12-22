import { Badge } from '@/shared/ui/Badge'

interface ListTotalBadgeProps {
	total?: number
	isLoading?: boolean
}

/**
 * Muestra un badge con el total de registros del listado o un skeleton mientras carga.
 */
export function ListTotalBadge({ total, isLoading }: ListTotalBadgeProps) {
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
