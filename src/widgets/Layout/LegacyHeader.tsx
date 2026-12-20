import { lazy, memo, Suspense, useContext } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AuthContext } from '@/app/providers/AuthContext'
import Logo from '@/shared/ui/Logo/Logo'
import { HamburgerMenu } from './HamburgerMenu'
import { Icon } from '@/shared/ui/icon/Icon'
import { PERMISSIONS } from '@/shared/config/permissions'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { CommandPaletteTrigger } from '@/features/command-palette/ui/CommandPaletteTrigger'
import { ThemeToggleButton } from '@/features/theme-toggle/ui/ThemeToggleButton'

const WelcomeBanner = lazy(() =>
	import('./WelcomeBanner').then(m => ({ default: m.WelcomeBanner }))
)
const WrapperBox = lazy(() => import('./WrapperBox').then(m => ({ default: m.WrapperBox })))
const Nav = lazy(() => import('./Nav').then(m => ({ default: m.Nav })))

export const LegacyHeader = memo(() => {
	const location = useLocation()
	const {
		auth: { user }
	} = useContext(AuthContext)

	const { hasPermission } = usePermissionCheck()

	return (
		<header className="z-50 md:sticky md:top-0">
			{user && <WelcomeBanner user={user} />}
			<div className="bg-azul flex h-16 min-h-16 w-full items-center justify-between gap-4 overflow-visible px-4 py-2 pl-0 shadow-lg md:text-sm dark:border-b dark:border-slate-800 dark:bg-slate-900">
				<div className="rounded-e-full bg-white p-1 pr-4 pl-8 dark:bg-slate-100">
					<Logo />
				</div>

				<nav
					aria-label="Navegación de usuario"
					className="flex flex-1 items-center justify-end gap-4 md:gap-8"
				>
					<CommandPaletteTrigger />
					<ThemeToggleButton variant="header" />
					{hasPermission(PERMISSIONS.USERS.READ_LIST) && (
						<Link
							to="/user-management"
							title="Gestión de Usuarios"
							aria-label="Gestión de Usuarios"
							className="hover:text-orange p-1 text-white transition-colors duration-200"
						>
							<Icon name="users" />
						</Link>
					)}
					<Link
						to="/profile"
						title="Perfil"
						aria-label="Perfil"
						className="hover:text-orange p-1 text-white transition-colors duration-200"
					>
						<Icon name="user" />
					</Link>

					{hasPermission(PERMISSIONS.SETTINGS.UPDATE) && (
						<Link
							to="/settings"
							title="Configuración"
							aria-label="Configuración"
							className="hover:text-orange p-1 text-white transition-colors duration-200"
						>
							<Icon name="settings" />
						</Link>
					)}
				</nav>
				<div className="hamburger-wrapper">
					<HamburgerMenu key={location.key} />
					<Suspense>
						<WrapperBox />
						<Nav />
					</Suspense>
				</div>
			</div>
		</header>
	)
})

LegacyHeader.displayName = 'LegacyHeader'
