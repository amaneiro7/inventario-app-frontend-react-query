import { cn } from '@/shared/lib/utils'

interface InputSkeletonProps {
	className?: string
	withHelpTooltip?: boolean
}

/**
 * Replica la altura total exacta de `.inputBox` (`3.35rem` definida en `input.css`)
 * para evitar saltos de layout (CLS) durante la carga de formularios y filtros.
 */
export const InputSkeleton = ({ className, withHelpTooltip = false }: InputSkeletonProps) => {
	return (
		<div className={cn('flex h-[3.35rem] w-full items-start gap-2', className)}>
			<div className="h-10 w-full animate-pulse rounded-md bg-slate-200 dark:bg-slate-700/80" />
			{withHelpTooltip && (
				<div className="mt-2 h-5 w-5 shrink-0 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700/80" />
			)}
		</div>
	)
}
