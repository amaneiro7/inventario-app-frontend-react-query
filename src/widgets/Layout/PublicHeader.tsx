import { memo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ThemeToggleButton } from '@/features/theme-toggle/ui/ThemeToggleButton'
import { LazyLogoImage } from '@/shared/ui/Images/LazyLogoImage'
import Typography from '@/shared/ui/Typography'

export const PublicHeader = memo(({ title, subtitle }: { title: string; subtitle: string }) => {
	return (
		<header className="border-border bg-card border-b shadow-xs">
			<div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
				<div className="flex items-center gap-3">
					<LazyLogoImage className="h-10 w-auto" width="40" height="40" />
					<div>
						<Typography
							variant="h4"
							weight="bold"
							color="azul"
							className="dark:text-azul-300 leading-tight"
						>
							{title}
						</Typography>
						<Typography variant="p" className="text-muted-foreground">
							{subtitle}
						</Typography>
					</div>
				</div>

				<div className="flex items-center gap-2">
					<ThemeToggleButton variant="surface" />
					<Link
						to="/login"
						className="border-border bg-card text-foreground hover:bg-accent hover:text-azul-700 dark:hover:text-azul-300 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold shadow-xs transition-colors"
					>
						<ArrowLeft className="h-4 w-4" />
						<span>Volver al Login</span>
					</Link>
				</div>
			</div>
		</header>
	)
})

PublicHeader.displayName = 'PublicHeader'
