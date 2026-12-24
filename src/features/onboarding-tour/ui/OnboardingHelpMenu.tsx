import { memo, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Compass, HelpCircle, Sparkles } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { PERMISSIONS } from '@/shared/config/permissions'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/shared/ui/DropdownMenu'
import { startOnboardingTour } from '../lib/startOnboardingTour'
import { resolveContextualTourId, TOUR_DEFINITIONS } from '../model/tourRegistry'

export const OnboardingHelpMenu = memo(() => {
	const location = useLocation()
	const userId = useAuthStore(state => state.user?.id)
	const { hasPermission } = usePermissionCheck()

	const contextualTourId = useMemo(
		() => resolveContextualTourId(location.pathname),
		[location.pathname]
	)

	const canReadManuals = hasPermission(PERMISSIONS.MANUALS.READ_LIST)

	const handleStartTour = (tourId: typeof contextualTourId | 'welcome') => {
		void startOnboardingTour(tourId, { userId })
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<button
					type="button"
					data-tour="help-menu"
					aria-label="Ayuda y guía rápida"
					title="Ayuda y guía interactiva"
					className="border-border bg-muted/70 text-foreground hover:bg-muted inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
				>
					<HelpCircle className="h-4 w-4" aria-hidden="true" />
				</button>
			</DropdownMenuTrigger>

			<DropdownMenuContent align="end" className="w-72">
				<DropdownMenuLabel>Ayuda y guías rápidas</DropdownMenuLabel>
				<DropdownMenuSeparator />

				{contextualTourId !== 'welcome' && (
					<DropdownMenuItem
						className="cursor-pointer gap-2"
						onSelect={() => handleStartTour(contextualTourId)}
					>
						<Sparkles className="text-naranja h-4 w-4 shrink-0" aria-hidden="true" />
						<span>Guía de esta pantalla: {TOUR_DEFINITIONS[contextualTourId].title}</span>
					</DropdownMenuItem>
				)}

				<DropdownMenuItem
					className="cursor-pointer gap-2"
					onSelect={() => handleStartTour('welcome')}
				>
					<Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
					<span>Recorrido general de la aplicación</span>
				</DropdownMenuItem>

				{canReadManuals && (
					<>
						<DropdownMenuSeparator />
						<DropdownMenuItem asChild className="cursor-pointer gap-2">
							<Link to="/knowledge-base">
								<BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
								<span>Manuales y Base de Conocimiento</span>
							</Link>
						</DropdownMenuItem>
					</>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	)
})

OnboardingHelpMenu.displayName = 'OnboardingHelpMenu'
