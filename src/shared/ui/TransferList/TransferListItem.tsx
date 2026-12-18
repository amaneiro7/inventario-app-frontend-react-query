import { memo } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { CloseIcon } from '@/shared/ui/icon/CloseIcon'
import { cn } from '@/shared/lib/utils'
import Typography from '../Typography'

export const TransferListItem = memo(
	({
		id,
		name,
		description,
		url,
		badge,
		isLoading = false,
		readOnly = false,
		onRemove
	}: {
		id: string
		name?: string
		description?: string
		url?: string
		badge?: string
		isLoading?: boolean
		readOnly?: boolean
		onRemove: (id: string) => void
	}) => {
		return (
			<li
				key={id}
				className={cn(
					'flex items-center justify-between gap-2 px-4 py-2 odd:bg-slate-100 even:bg-slate-200 dark:odd:bg-slate-900/70 dark:even:bg-slate-800/70',
					isLoading && 'animate-pulse-medium text-transparent'
				)}
			>
				<Typography variant="p" className="flex flex-col gap-1">
					<span className="flex flex-wrap items-center gap-2 text-sm font-medium text-gray-900 dark:text-slate-100">
						{url ? (
							<Link
								to={url}
								className="text-azul dark:text-azul-300 inline-flex items-center gap-1 hover:underline"
								title={`Abrir ${name ?? id}`}
							>
								<span>{name}</span>
								<ExternalLink className="h-3.5 w-3.5 shrink-0" />
							</Link>
						) : (
							<span>{name}</span>
						)}
						{badge && (
							<span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
								{badge}
							</span>
						)}
					</span>
					{description && (
						<span className="text-xs text-gray-500 dark:text-slate-400">
							{description}
						</span>
					)}
				</Typography>
				<button
					className={cn(
						'cursor-pointer rounded-full p-1 text-slate-700 transition-colors hover:bg-slate-300 focus:outline-hidden disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-700 dark:disabled:text-slate-600'
					)}
					type="button"
					onClick={() => onRemove(id)}
					title="Eliminar elemento de la lista"
					disabled={readOnly}
				>
					<CloseIcon className="h-4 w-4" />
				</button>
			</li>
		)
	}
)

TransferListItem.displayName = 'TransferListItem'
