import { lazy, memo, Suspense, useContext, useMemo, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, LogOut, Menu, PanelLeft, Settings, User, Users } from 'lucide-react'
import { AuthContext } from '@/app/providers/AuthContext'
import { findActiveNavTitle, glpiNavigationGroups } from '@/app/providers/routes/navigation'
import { CommandPaletteTrigger } from '@/features/command-palette/ui/CommandPaletteTrigger'
import { NotificationCenter } from '@/features/notifications/ui/NotificationCenter'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { OnboardingHelpMenu } from '@/features/onboarding-tour/ui/OnboardingHelpMenu'
import { ThemeToggleButton } from '@/features/theme-toggle/ui/ThemeToggleButton'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useGreetings } from '@/shared/lib/hooks/useGreetings'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/shared/ui/DropdownMenu'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { type ModalRef } from '@/shared/ui/Modal/Modal'

const Dialog = lazy(() => import('@/shared/ui/Modal/Modal').then(m => ({ default: m.Dialog })))

interface HeaderProps {
	sidebarCollapsed: boolean
	mobileMenuOpen: boolean
	onToggleSidebar: () => void
	onToggleMobileMenu: () => void
}

export const Header = memo(
	({ sidebarCollapsed, mobileMenuOpen, onToggleSidebar, onToggleMobileMenu }: HeaderProps) => {
		const location = useLocation()
		const dialogExitRef = useRef<ModalRef>(null)
		const {
			auth: { user, logout }
		} = useContext(AuthContext)
		const { hasPermission } = usePermissionCheck()
		const { greeting } = useGreetings()

		const activeTitle = useMemo(
			() => findActiveNavTitle(location.pathname, glpiNavigationGroups),
			[location.pathname]
		)

		const fullName = [user?.employee?.name, user?.employee?.lastName].filter(Boolean).join(' ')
		const initials = [user?.employee?.name?.[0], user?.employee?.lastName?.[0]]
			.filter(Boolean)
			.join('')
			.toUpperCase()

		const handleOpenLogout = () => dialogExitRef.current?.handleOpen()
		const handleCloseLogout = () => dialogExitRef.current?.handleClose()
		const handleConfirmLogout = () => {
			logout()
			handleCloseLogout()
		}

		return (
			<>
				<header className="bg-card text-foreground border-border sticky top-0 z-30 flex h-14 min-h-14 w-full items-center justify-between gap-3 border-b px-3 shadow-xs sm:px-5 dark:border-slate-800 dark:bg-slate-900 dark:text-white">
					{/* Controles de barra lateral y contexto actual */}
					<div className="flex min-w-0 items-center gap-2.5">
						<button
							type="button"
							onClick={onToggleMobileMenu}
							aria-expanded={mobileMenuOpen}
							aria-controls="mobile-sidebar"
							aria-label={
								mobileMenuOpen
									? 'Cerrar menú de navegación'
									: 'Abrir menú de navegación'
							}
							className="border-border bg-muted/70 text-foreground hover:bg-muted inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors md:hidden dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
						>
							<Menu className="h-4 w-4" aria-hidden="true" />
						</button>

						<button
							type="button"
							onClick={onToggleSidebar}
							aria-expanded={!sidebarCollapsed}
							aria-label={
								sidebarCollapsed
									? 'Expandir barra lateral'
									: 'Contraer barra lateral'
							}
							title={
								sidebarCollapsed
									? 'Expandir barra lateral'
									: 'Contraer barra lateral'
							}
							className="border-border bg-muted/70 text-foreground hover:bg-muted hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors md:inline-flex dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
						>
							<PanelLeft className="h-4 w-4" aria-hidden="true" />
						</button>

						<div className="min-w-0">
							<p className="text-foreground truncate text-sm font-semibold dark:text-white">
								{activeTitle}
							</p>
						</div>
					</div>

					{/* Acciones globales y menú de usuario */}
					<nav
						aria-label="Herramientas globales y sesión"
						className="flex shrink-0 items-center gap-2 sm:gap-3"
					>
						<CommandPaletteTrigger />
						<NotificationCenter />
						<OnboardingHelpMenu />
						<ThemeToggleButton variant="header" />

						{user && (
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<button
										type="button"
										data-tour="user-menu"
										aria-label="Menú de usuario"
										className="border-border bg-muted/70 text-foreground hover:bg-muted inline-flex max-w-48 cursor-pointer items-center gap-2 rounded-lg border px-2 py-1 text-left text-xs transition-colors sm:px-2.5 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
									>
										<span
											aria-hidden="true"
											className="bg-naranja inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
										>
											{initials || 'U'}
										</span>
										<span className="hidden truncate font-medium sm:inline">
											{fullName || user.employee?.userName || 'Usuario'}
										</span>
										<ChevronDown
											className="h-3.5 w-3.5 shrink-0 opacity-80"
											aria-hidden="true"
										/>
									</button>
								</DropdownMenuTrigger>

								<DropdownMenuContent align="end" className="w-64">
									<DropdownMenuLabel className="font-normal">
										<div className="flex flex-col space-y-1">
											<p className="text-foreground text-sm leading-none font-semibold">
												{greeting}, {fullName || user.employee?.userName}
											</p>
											<p className="text-muted-foreground text-xs">
												Último acceso:{' '}
												{user.lastLoginAt
													? formatDateTime(user.lastLoginAt)
													: 'Primer inicio'}
											</p>
											<p className="text-muted-foreground text-xs">
												IP: {user.lastLoginIp ?? 'No registrada'}
											</p>
										</div>
									</DropdownMenuLabel>

									<DropdownMenuSeparator />

									<DropdownMenuItem asChild className="cursor-pointer gap-2">
										<Link to="/profile">
											<User className="h-4 w-4" aria-hidden="true" />
											<span>Mi perfil</span>
										</Link>
									</DropdownMenuItem>

									{hasPermission(PERMISSIONS.USERS.READ_LIST) && (
										<DropdownMenuItem asChild className="cursor-pointer gap-2">
											<Link to="/user-management">
												<Users className="h-4 w-4" aria-hidden="true" />
												<span>Gestión de usuarios</span>
											</Link>
										</DropdownMenuItem>
									)}

									{hasPermission(PERMISSIONS.SETTINGS.UPDATE) && (
										<DropdownMenuItem asChild className="cursor-pointer gap-2">
											<Link to="/settings">
												<Settings className="h-4 w-4" aria-hidden="true" />
												<span>Configuración</span>
											</Link>
										</DropdownMenuItem>
									)}

									<DropdownMenuSeparator />

									<DropdownMenuItem
										onSelect={handleOpenLogout}
										className="text-status-danger focus:text-status-danger cursor-pointer gap-2 font-medium"
									>
										<LogOut className="h-4 w-4" aria-hidden="true" />
										<span>Cerrar sesión</span>
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						)}
					</nav>
				</header>

				<Suspense>
					<Dialog ref={dialogExitRef} ariaLabel="Confirmar cierre de sesión" size="sm">
						<ConfirmationModal
							title="Cerrar sesión"
							onCancel={handleCloseLogout}
							onConfirm={handleConfirmLogout}
							description={
								<>¿Está seguro que desea {<strong>Cerrar la Sesión</strong>}?</>
							}
						/>
					</Dialog>
				</Suspense>
			</>
		)
	}
)

Header.displayName = 'Header'
