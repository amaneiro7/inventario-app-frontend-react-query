import Typography from '@/shared/ui/Typography'
import { NetworkLinkListSkeleton } from '../skeletons/NetworkLinkListSkeleton'

// A generic interface for any item that can be displayed in this list.
// The actual DTOs (e.g., DeviceMonitoringDto, LocationMonitoringDto) should implement this.
export interface GenericMonitorableItem {
	id: string // Unique identifier for the list key
	name: string // Main name to display (e.g., computerName, locationName)
	status: string // The raw status string (e.g., "ONLINE", "OFFLINE")
	subDetail: string | null // Optional: for IP Address or any other secondary detail
}

interface GenericMonitoringListProps<T extends GenericMonitorableItem> {
	items: T[]
	isLoading: boolean
	emptyMessage: string
	emptySubMessage?: string
	listTitle?: string
	listAriaLabel: string
	RenderItem: (item: T) => React.ReactNode
	LoadingSkeleton?: React.ComponentType | React.ElementType // Could be a function component or element
}

export function GenericMonitoringList<T extends GenericMonitorableItem>({
	items,
	isLoading,
	emptyMessage,
	emptySubMessage,
	listTitle,
	listAriaLabel,
	RenderItem,
	LoadingSkeleton = NetworkLinkListSkeleton // Default skeleton
}: GenericMonitoringListProps<T>) {
	if (isLoading) {
		return (
			<output className="block" aria-label="Cargando lista de elementos monitoreados">
				<LoadingSkeleton />
			</output>
		)
	}

	if (items.length === 0) {
		return (
			<output
				className="border-border bg-muted/50 block space-y-2 rounded-lg border p-4 text-center shadow-sm"
				aria-live="polite"
				aria-atomic="true"
			>
				<Typography
					variant="p"
					weight="medium"
					option="small"
					className="text-foreground font-semibold"
				>
					{emptyMessage}
				</Typography>
				{emptySubMessage && (
					<Typography variant="p" option="tiny" className="text-muted-foreground">
						{emptySubMessage}
					</Typography>
				)}
			</output>
		)
	}

	return (
		<>
			{listTitle && (
				<Typography
					variant="p"
					weight="medium"
					option="small"
					className="text-foreground mb-3"
				>
					{listTitle}
				</Typography>
			)}
			<ul
				className="h-full min-h-0 flex-1 space-y-2 overflow-auto overflow-y-auto pr-2"
				aria-label={listAriaLabel}
			>
				{/* Items are passed already filtered and potentially sorted from the parent */}
				{items.map(item => (
					<li
						key={item.id} // Ensure 'id' is always present in T
						className="border-border bg-card text-card-foreground flex items-center justify-between gap-3 rounded-md border p-3 shadow-sm transition-shadow duration-200 hover:shadow-md"
						aria-label={`${item.name}, estado: ${item.status}`}
					>
						{RenderItem(item)}
					</li>
				))}
			</ul>
		</>
	)
}
