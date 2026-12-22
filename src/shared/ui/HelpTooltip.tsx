import { lazy, Suspense } from 'react'

const Tooltip = lazy(() => import('@/shared/ui/Tooltip').then(m => ({ default: m.Tooltip })))
const TooltipContent = lazy(() =>
	import('@/shared/ui/Tooltip').then(m => ({ default: m.TooltipContent }))
)
const TooltipTrigger = lazy(() =>
	import('@/shared/ui/Tooltip').then(m => ({ default: m.TooltipTrigger }))
)

interface HelpTooltipProps {
	text: string
	label?: string
}

const triggerClassName =
	'border-border bg-muted text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring mt-1 inline-flex h-5 w-5 shrink-0 cursor-help items-center justify-center rounded-full border text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none'

export const HelpTooltip = ({ text, label = 'Más información' }: HelpTooltipProps) => {
	return (
		<Suspense
			fallback={
				<span aria-hidden="true" className={triggerClassName}>
					?
				</span>
			}
		>
			<Tooltip>
				<TooltipTrigger type="button" tabIndex={-1} aria-label={label} title={label} className={triggerClassName}>
					?
				</TooltipTrigger>
				<TooltipContent className="max-w-xs" side="right" align="center" sideOffset={10}>
					<p className="max-w-xs text-center">{text}</p>
				</TooltipContent>
			</Tooltip>
		</Suspense>
	)
}
