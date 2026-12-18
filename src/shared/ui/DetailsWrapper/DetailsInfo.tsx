import { memo } from 'react'
import Typography from '../Typography'

interface Props {
	title: string
	children: React.ReactNode
}

export const DetailsInfo = memo(({ title, children }: Props) => {
	return (
		<div className="fit bg-card text-card-foreground border-border/70 flex w-full justify-center rounded-2xl border p-4 shadow-xs">
			<div className="border-border h-full w-full max-w-2xl overflow-hidden rounded-lg border shadow-md md:w-2/3 lg:w-1/2 dark:bg-slate-900/60 dark:shadow-black/40">
				<Typography color="white" className="bg-azul w-full px-4 py-2 dark:bg-slate-800">
					{title}
				</Typography>
				<dl className="divide-y divide-gray-300 dark:divide-slate-800">{children}</dl>
			</div>
		</div>
	)
})
