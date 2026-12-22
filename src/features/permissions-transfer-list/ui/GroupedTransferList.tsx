import { memo } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/ui/Accordion'

interface GroupedTransferListProps {
	title: string
}

export const GroupedTransferList = memo(
	({ title, children }: React.PropsWithChildren<GroupedTransferListProps>) => {
		return (
			<Accordion
				type="single"
				collapsible
				className="border-border bg-card my-2 w-full rounded-lg border shadow-sm transition-all duration-300 hover:shadow-md"
			>
				<AccordionItem value={title} className="border-b-0">
					<AccordionTrigger className='text-foreground hover:bg-accent/50 group cursor-pointer rounded-lg px-4 py-3 text-left font-semibold transition-colors ease-in-out hover:no-underline data-[state="open"]:rounded-t-lg data-[state="open"]:rounded-b-none'>
						{title}
					</AccordionTrigger>
					<AccordionContent className="p-0">
						<ul className="divide-border border-border flex w-full flex-col divide-y border-t">
							{children}
						</ul>
					</AccordionContent>
				</AccordionItem>
			</Accordion>
		)
	}
)

GroupedTransferList.displayName = 'GroupedTransferList'
