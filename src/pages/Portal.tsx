import { lazy, Suspense, use, useRef, type JSX } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Building2, CalendarDays, FileSignature, HelpCircle, UserRound } from 'lucide-react'
import { AuthContext } from '@/app/providers/AuthContext'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { useUserPermissions } from '@/features/auth/hook/useUserPermissions'
import { startOnboardingTour } from '@/features/onboarding-tour/lib/startOnboardingTour'
import { FEATURE_FLAGS } from '@/shared/config/featureFlags'
import { PERMISSIONS } from '@/shared/config/permissions'
import { PortalTicketsSection } from '@/features/tickets/ui/PortalTicketsSection'
import { UserTypeEnum } from '@/entities/user/domain/value-objects/UserType'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { LogoutIcon } from '@/shared/ui/icon/LogoutIcon'
import { Loading } from '@/shared/ui/Loading'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { Seo } from '@/shared/ui/Seo'

const TicketsConsoleWorkspace = lazy(() =>
	import('@/features/tickets/ui/TicketsConsoleWorkspace').then(m => ({
		default: m.TicketsConsoleWorkspace
	}))
)

/**
 * `Portal`
 * @returns {JSX.Element}
 * @description Vista ligera de autoservicio para usuarios con `userType === 'PORTAL'`.
 * Evita montar `PrivateLayout` y cargar endpoints de inventario que responderían 403.
 */
const Portal = (): JSX.Element => {
	const dialogExitRef = useRef<ModalRef>(null)
	const {
		auth: { logout, user, isLogged, userType }
	} = use(AuthContext)
	const { data, isLoading } = useUserPermissions()
	const { hasPermission } = usePermissionCheck()
	const hasTicketConsoleAccess =
		hasPermission(PERMISSIONS.TICKETS.READ_LIST) ||
		hasPermission(PERMISSIONS.TICKETS.CREATE_ON_BEHALF) ||
		hasPermission(PERMISSIONS.TICKETS.REDIRECT) ||
		hasPermission(PERMISSIONS.TICKETS.READ_DASHBOARD) ||
		hasPermission(PERMISSIONS.TICKET_CATALOG.READ_LIST)

	const handleOpen = () => dialogExitRef.current?.handleOpen()
	const handleClose = () => dialogExitRef.current?.handleClose()
	const handleLogout = async () => {
		handleClose()
		await logout()
	}

	if (!isLogged) {
		return <Navigate to="/login" replace />
	}

	const effectiveUserType = data?.userType ?? userType ?? user?.userType ?? null

	if (!effectiveUserType && isLoading) {
		return <Loading />
	}

	if (effectiveUserType && effectiveUserType !== UserTypeEnum.PORTAL) {
		if (data && data.permissions.length > 0) {
			return <Navigate to="/" replace />
		}
		if (!isLoading) {
			return <Navigate to="/no-permissions" replace />
		}
		return <Loading />
	}

	const fullName = `${user?.employee?.name ?? ''} ${user?.employee?.lastName ?? ''}`.trim()
	const displayName = fullName || user?.userName || 'Empleado'

	return (
		<>
			<Seo
				title="Portal de Empleados"
				description="Portal corporativo de autoservicio para solicitudes de soporte."
			/>
			<div className="bg-background text-foreground flex min-h-dvh flex-col">
				<a
					href="#main-content"
					className="bg-azul focus:ring-ring sr-only fixed top-3 left-3 z-50 rounded-md px-3 py-2 text-xs font-semibold text-white shadow-md focus:not-sr-only focus:ring-2 focus:outline-none"
				>
					Saltar al contenido principal
				</a>
				<header className="border-border bg-card border-b">
					<div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
						<div className="flex min-w-0 items-center gap-3">
							<div className="bg-azul/10 text-azul dark:bg-azul-300/15 dark:text-azul-300 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
								<Building2 className="h-5 w-5" aria-hidden="true" />
							</div>
							<div className="min-w-0">
								<div data-tour="portal-tools" className="flex flex-wrap items-center gap-2">
									<span className="text-foreground truncate text-sm font-semibold sm:text-base">
										Portal de Empleados
									</span>
									<Badge variant="info-soft" size="sm">
										Portal
									</Badge>
								</div>
								{user?.userName && (
									<p className="text-muted-foreground truncate text-xs">
										{user.userName}
									</p>
								)}
							</div>
						</div>

						<div className="flex items-center gap-2">
							{FEATURE_FLAGS.ticketsModule && (
							<button
								type="button"
								onClick={() =>
									void startOnboardingTour(
										hasTicketConsoleAccess
											? 'tickets-console'
											: 'portal-tickets',
										{
											userId: user?.id
										}
									)
								}
								title="Ver guía paso a paso del portal"
								className="border-border bg-muted/60 text-foreground hover:bg-muted inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
							>
								<HelpCircle className="text-naranja h-4 w-4" aria-hidden />
								Guía rápida
							</button>
							)}
							<Button
								aria-label="Cerrar sesión del portal"
								buttonSize="small"
								color="blue"
								size="content"
								type="button"
								text="Cerrar Sesión"
								onClick={handleOpen}
								icon={
									<LogoutIcon width={18} className="aspect-square" aria-hidden />
								}
							/>
						</div>
					</div>
				</header>

				<main
					id="main-content"
					className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8"
				>
					<div className="flex flex-wrap items-end justify-between gap-4">
						<div className="space-y-1">
							<h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
								¡Bienvenido, {displayName}!
							</h1>
							<p className="text-muted-foreground text-sm">
								Gestiona tus solicitudes de soporte y consulta herramientas
								corporativas.
							</p>
						</div>

						<div data-tour="portal-tools" className="flex flex-wrap items-center gap-2">
							<Link
								to="/employee-signature"
								className="border-border bg-card hover:border-azul/40 hover:bg-muted/60 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors"
							>
								<FileSignature
									className="text-azul dark:text-azul-300 h-4 w-4"
									aria-hidden="true"
								/>
								Firma Corporativa
							</Link>
							<Link
								to="/payment-schedules"
								className="border-border bg-card hover:border-azul/40 hover:bg-muted/60 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors"
							>
								<CalendarDays
									className="text-azul dark:text-azul-300 h-4 w-4"
									aria-hidden="true"
								/>
								Calendario de Pagos
							</Link>
						</div>
					</div>

					{FEATURE_FLAGS.ticketsModule ? (
						hasTicketConsoleAccess ? (
							<Suspense fallback={<Loading />}>
								<TicketsConsoleWorkspace />
							</Suspense>
						) : (
							<PortalTicketsSection />
						)
					) : (
						<Card>
							<CardContent className="text-muted-foreground p-6 text-center text-sm">
								Próximamente podrás registrar y dar seguimiento a tus solicitudes de
								soporte desde este portal.
							</CardContent>
						</Card>
					)}

					<Card>
						<CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs sm:px-6">
							<div className="flex items-center gap-2 font-semibold">
								<UserRound
									className="text-azul dark:text-azul-300 h-4 w-4"
									aria-hidden="true"
								/>
								<span>Cuenta: {user?.userName ?? 'No disponible'}</span>
							</div>
							<span className="text-muted-foreground">
								Correo: {user?.employee?.email ?? 'No registrado'}
							</span>
							<span className="text-muted-foreground">
								Último acceso:{' '}
								{user?.lastLoginAt
									? formatDateTime(user.lastLoginAt)
									: 'Primera sesión'}
							</span>
						</CardContent>
					</Card>
				</main>
			</div>

			<Suspense fallback={null}>
				<Dialog ref={dialogExitRef} ariaLabel="Confirmar cierre de sesión" size="sm">
					<ConfirmationModal
						title="Cerrar sesión"
						onCancel={handleClose}
						onConfirm={handleLogout}
						description={
							<>¿Está seguro que desea {<strong>Cerrar la Sesión</strong>}?</>
						}
					/>
				</Dialog>
			</Suspense>
		</>
	)
}

export default Portal
