import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/ui/Accordion'
import { cn } from '@/shared/lib/utils'

interface CollapsableBoxWrapperProps extends React.PropsWithChildren {
	title?: string
	titleBadge?: React.ReactNode
	className?: string
	isDefaultOpen?: boolean
	headerActions?: React.ReactNode
}

export default function CollapsableBoxWrapper({
	children,
	title = 'Filtros de búsqueda',
	titleBadge,
	className,
	isDefaultOpen = false,
	headerActions
}: CollapsableBoxWrapperProps) {
	return (
		<Accordion
			type="single"
			collapsible
			className={cn('w-full', className)}
			defaultValue={isDefaultOpen ? 'item-1' : undefined}
		>
			<AccordionItem value="item-1" className="border-none">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex flex-wrap items-center gap-2">
						<AccordionTrigger className="text-azul dark:text-azul-300 flex-none gap-2 py-2 text-sm font-semibold tracking-wider normal-case hover:no-underline focus:ring-0">
							{title}
						</AccordionTrigger>
						{titleBadge}
					</div>
					{headerActions ? (
						<div className="flex flex-wrap items-center gap-2">{headerActions}</div>
					) : null}
				</div>
				<AccordionContent className="pt-4 pb-1">{children}</AccordionContent>
			</AccordionItem>
		</Accordion>
	)
}
