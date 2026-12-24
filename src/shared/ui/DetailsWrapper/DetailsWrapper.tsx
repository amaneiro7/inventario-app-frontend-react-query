import cn from 'classnames'
import { memo } from 'react'
import { twMerge } from 'tailwind-merge'

interface Props
	extends React.PropsWithChildren<
		React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>
	> {
	borderColor?: keyof typeof Color
}

const Color = {
	orange: 'naranja-400',
	blue: 'azul',
	green: 'verde',
	red: 'rojo'
} as const

export const DetailsWrapper = memo(({ borderColor = 'blue', children, ...props }: Props) => {
	const classes = twMerge(
		'mx-auto mb-5 flex h-full w-full min-w-0 flex-col gap-4 rounded border-t-2 bg-gray-200 p-4 dark:bg-slate-900/60',
		cn({
			[`border-${Color[borderColor]}`]: borderColor
		}),
		props?.className
	)
	return (
		<section className={classes} {...props}>
			{children}
		</section>
	)
})
