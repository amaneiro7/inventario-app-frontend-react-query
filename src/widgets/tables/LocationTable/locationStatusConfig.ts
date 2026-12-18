import { CheckCircle, Clock, Construction, Hammer, XCircle } from 'lucide-react'
import { LocationStatusByName } from '@/entities/locations/locationStatus/domain/entity/LocationStatusOptionsByName'

// Configuration for status visual mapping
export const LOCATION_STATUS_CONFIG: Record<
	LocationStatusByName,
	{
		colorClass: string // Tailwind classes for background and border
		textColorClass: string // Tailwind class for text color
		icon: React.ElementType // Lucide React icon component
		displayName: string // User-friendly name
	}
> = {
	[LocationStatusByName.OPERATIONAL]: {
		colorClass: 'border-azul dark:border-t-azul-400',
		textColorClass: 'text-verde-800 dark:text-emerald-400',
		icon: CheckCircle,
		displayName: 'Operativa'
	},
	[LocationStatusByName.TEMPORARILY_CLOSED]: {
		colorClass:
			'bg-amarillo-50 border-amarillo-300 dark:bg-amber-950/35 dark:border-amber-800/70 dark:border-t-amber-500',
		textColorClass: 'text-amarillo-800 dark:text-amber-300',
		icon: Clock,
		displayName: 'Cerrada Temporalmente'
	},
	[LocationStatusByName.CLOSED_PERMANENTLY]: {
		colorClass:
			'bg-rojo-50 border-rojo-300 dark:bg-rose-950/35 dark:border-rose-800/70 dark:border-t-rose-500',
		textColorClass: 'text-rojo-800 dark:text-rose-300',
		icon: XCircle,
		displayName: 'Cerrada Permanentemente'
	},
	[LocationStatusByName.PLANNED_CLOSURE]: {
		colorClass:
			'bg-naranja-50 border-naranja-300 dark:bg-orange-950/35 dark:border-orange-800/70 dark:border-t-orange-500',
		textColorClass: 'text-naranja-800 dark:text-orange-300',
		icon: Hammer,
		displayName: 'Cierre Planificado'
	},
	[LocationStatusByName.UNDER_CONSTRUCTION]: {
		colorClass:
			'bg-blue-50 border-blue-300 dark:bg-blue-950/35 dark:border-blue-800/70 dark:border-t-blue-400',
		textColorClass: 'text-blue-800 dark:text-blue-300',
		icon: Construction,
		displayName: 'En Construcción'
	}
	// Fallback for any status not explicitly defined
	// You might want to add a default case if your API can return other status strings
	// For example, if you have a 'Not Available' status, you might want a gray color.
	// [key: string]: { colorClass: string; textColorClass: string; icon: React.ElementType; displayName: string; }
}
