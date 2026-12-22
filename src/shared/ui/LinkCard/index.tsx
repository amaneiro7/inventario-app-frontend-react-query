import { memo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Icon, type IconName } from '../icon/Icon'

export type LinkCardAccent = 'azul' | 'naranja' | 'indigo' | 'emerald'

interface LinkCardProps {
	title: string
	description: string
	iconName: IconName
	to: string
	accent?: LinkCardAccent
}

const ACCENT_STYLES: Record<
	LinkCardAccent,
	{
		strip: string
		iconBadge: string
		hoverBorder: string
		hoverTitle: string
		hoverArrow: string
	}
> = {
	azul: {
		strip: 'bg-azul dark:bg-azul-400',
		iconBadge: 'bg-azul/10 text-azul dark:bg-azul-500/15 dark:text-azul-300',
		hoverBorder: 'hover:border-azul/40 dark:hover:border-azul-400/50',
		hoverTitle: 'group-hover:text-azul dark:group-hover:text-azul-300',
		hoverArrow: 'group-hover:text-azul dark:group-hover:text-azul-300'
	},
	naranja: {
		strip: 'bg-naranja-500 dark:bg-naranja-400',
		iconBadge: 'bg-naranja-500/10 text-naranja-700 dark:bg-naranja-500/15 dark:text-naranja-300',
		hoverBorder: 'hover:border-naranja-500/40 dark:hover:border-naranja-400/50',
		hoverTitle: 'group-hover:text-naranja-700 dark:group-hover:text-naranja-300',
		hoverArrow: 'group-hover:text-naranja-700 dark:group-hover:text-naranja-300'
	},
	indigo: {
		strip: 'bg-indigo-600 dark:bg-indigo-400',
		iconBadge: 'bg-indigo-600/10 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
		hoverBorder: 'hover:border-indigo-500/40 dark:hover:border-indigo-400/50',
		hoverTitle: 'group-hover:text-indigo-700 dark:group-hover:text-indigo-300',
		hoverArrow: 'group-hover:text-indigo-700 dark:group-hover:text-indigo-300'
	},
	emerald: {
		strip: 'bg-emerald-600 dark:bg-emerald-400',
		iconBadge: 'bg-emerald-600/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
		hoverBorder: 'hover:border-emerald-500/40 dark:hover:border-emerald-400/50',
		hoverTitle: 'group-hover:text-emerald-700 dark:group-hover:text-emerald-300',
		hoverArrow: 'group-hover:text-emerald-700 dark:group-hover:text-emerald-300'
	}
}

export const LinkCard = memo(
	({ title, description, iconName, to, accent = 'azul' }: LinkCardProps) => {
		const styles = ACCENT_STYLES[accent]

		return (
			<Link
				to={to}
				className={cn(
					'group border-border bg-card text-card-foreground focus-visible:ring-ring relative flex h-full flex-col justify-between overflow-hidden rounded-xl border p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:outline-none',
					styles.hoverBorder
				)}
			>
				<span
					aria-hidden="true"
					className={cn(
						'absolute inset-x-0 top-0 h-1 w-full opacity-75 transition-opacity duration-200 group-hover:opacity-100',
						styles.strip
					)}
				/>

				<div className="mb-4 flex items-center justify-between gap-3">
					<span
						className={cn(
							'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
							styles.iconBadge
						)}
					>
						<Icon name={iconName} className="h-5 w-5" aria-hidden="true" />
					</span>

					<ArrowRight
						className={cn(
							'text-muted-foreground/70 h-4 w-4 shrink-0 transition-all duration-200 group-hover:translate-x-0.5',
							styles.hoverArrow
						)}
						aria-hidden="true"
					/>
				</div>

				<div className="min-w-0">
					<h3
						className={cn(
							'text-card-foreground text-base leading-snug font-semibold tracking-tight transition-colors duration-200',
							styles.hoverTitle
						)}
					>
						{title}
					</h3>
					{description && (
						<p className="text-muted-foreground mt-1.5 line-clamp-2 text-sm leading-relaxed">
							{description}
						</p>
					)}
				</div>
			</Link>
		)
	}
)

LinkCard.displayName = 'LinkCard'
