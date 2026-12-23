import { memo } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/app/providers/ThemeContext'
import { cn } from '@/shared/lib/utils'

interface ThemeToggleButtonProps {
	variant?: 'header' | 'surface'
	className?: string
}

export const ThemeToggleButton = memo(
	({ variant = 'header', className }: ThemeToggleButtonProps) => {
		const { resolvedTheme, toggleTheme } = useTheme()
		const isDark = resolvedTheme === 'dark'
		const label = isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'

		return (
			<button
				type="button"
				onClick={toggleTheme}
				aria-label={label}
				title={label}
				className={cn(
					'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors',
					variant === 'header'
						? 'border-border bg-muted/70 text-foreground hover:bg-muted dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20'
						: 'border-border bg-card text-foreground hover:bg-accent shadow-xs',
					className
				)}
			>
				{isDark ? (
					<Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />
				) : (
					<Moon className="h-4 w-4" aria-hidden="true" />
				)}
			</button>
		)
	}
)

ThemeToggleButton.displayName = 'ThemeToggleButton'
