import { memo } from 'react'
import { Link } from 'react-router-dom'
import { ThinRightIcon } from '@/shared/ui/icon/ThinRightIcon'
import Typography from '../Typography'

interface InfoBoxTitleProps {
	title: string | React.ReactNode
	url?: string
	state?: object
}

export const InfoBoxTitle = memo(({ title, url, state }: InfoBoxTitleProps) => {
	const isTitleString = typeof title === 'string'
	return (
		<Typography
			variant="p"
			weight="bold"
			color="azul"
			align="left"
			className="dark:text-azul-300 mb-2 inline-flex grow items-center justify-between"
		>
			{isTitleString ? <span>{title}</span> : title}
			{url && isTitleString && (
				<span className="group relative ml-4 h-8 w-8 shrink-0">
					<Link
						className="absolute inset-0 z-10 h-8 w-8"
						state={state}
						to={url ?? '#'}
						aria-label={`Ir a ${title}`}
					/>
					<ThinRightIcon className="fill-azul dark:fill-azul-300 w-8 transition-transform duration-300 group-hover:translate-x-2" />
				</span>
			)}
		</Typography>
	)
})
