import { Skeleton } from '@/shared/ui/skeletons/Skeleton'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableRow } from '@/shared/ui/Table/TableRow'

export const AccessPolicyTableLoading = () => (
	<TableRow>
		<TableCell aria-colindex={1} size="medium">
			<Skeleton className="h-4 w-full" />
		</TableCell>
		<TableCell className="@t-1md:table-cell hidden" aria-colindex={2} size="xxSmall">
			<Skeleton className="h-4 w-full" />
		</TableCell>
		<TableCell className="@t-md:table-cell hidden" aria-colindex={3} size="small">
			<Skeleton className="h-4 w-full" />
		</TableCell>
		<TableCell className="@t-sm:table-cell hidden" aria-colindex={4} size="large">
			<Skeleton className="h-4 w-full" />
		</TableCell>
		<TableCell aria-colindex={5} className="@t-1sm:table-cell hidden" size="medium">
			<Skeleton className="h-4 w-full" />
		</TableCell>
		<TableCell className="@t-1xl:table-cell hidden" aria-colindex={6} size="xxLarge">
			<Skeleton className="h-4 w-full" />
		</TableCell>
		<TableCell aria-colindex={7} stickyRight size="xSmall">
			<Skeleton className="h-4 w-full" />
		</TableCell>
	</TableRow>
)
