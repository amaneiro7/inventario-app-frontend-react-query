import { Suspense, use, useRef, type JSX } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Building2, CalendarDays, FileSignature, Ticket, UserRound } from 'lucide-react'
import { AuthContext } from '@/app/providers/AuthContext'
import { useUserPermissions } from '@/features/auth/hook/useUserPermissions'
import { UserTypeEnum } from '@/entities/user/domain/value-objects/UserType'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card'
import { LogoutIcon } from '@/shared/ui/icon/LogoutIcon'
import { Loading } from '@/shared/ui/Loading'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { Seo } from '@/shared/ui/Seo'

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
				description="Portal corporativo de autoservicio para empleados."
			/>
			<div className="bg-background text-foreground flex min-h-dvh flex-col">
				<header className="border-border bg-card border-b">
					<div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
						<div className="flex min-w-0 items-center gap-3">
							<div className="bg-azul/10 text-azul dark:bg-azul-300/15 dark:text-azul-300 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
								<Building2 className="h-5 w-5" aria-hidden="true" />
							</div>
							<div className="min-w-0">
								<div className="flex flex-wrap items-center gap-2">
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

						<Button
							aria-label="Cerrar sesión del portal"
							buttonSize="small"
							color="blue"
							size="content"
							type="button"
							text="Cerrar Sesión"
							onClick={handleOpen}
							icon={<LogoutIcon width={18} className="aspect-square" aria-hidden />}
						/>
					</div>
				</header>

				<main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-10">
					<Card>
						<CardContent className="space-y-4 p-6">
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant="info-soft" size="md">
									Portal de Empleados
								</Badge>
								<Badge variant="success-soft" size="md">
									Sesión Corporativa (AD)
								</Badge>
							</div>
							<div className="space-y-2">
								<h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
									¡Bienvenido, {displayName}!
								</h1>
								<p className="text-muted-foreground max-w-2xl text-sm leading-relaxed sm:text-base">
									Has ingresado correctamente con tu cuenta corporativa. Próximamente
									podrás crear y dar seguimiento a tus{' '}
									<strong className="text-foreground">Tickets de Soporte</strong>{' '}
									directamente desde este portal.
								</p>
							</div>
						</CardContent>
					</Card>

					<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
						<Card className="flex flex-col">
							<CardHeader className="pb-3">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<div className="flex items-center gap-2.5">
										<div className="bg-amber-500/10 text-amber-600 dark:text-amber-400 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
											<Ticket className="h-5 w-5" aria-hidden="true" />
										</div>
										<CardTitle className="text-lg">Tickets de Soporte</CardTitle>
									</div>
									<Badge variant="warning-soft" size="sm">
										Próximamente
									</Badge>
								</div>
							</CardHeader>
							<CardContent className="text-muted-foreground text-sm leading-relaxed">
								Este módulo estará disponible en la próxima fase para registrar
								solicitudes técnicas, consultar su estado en tiempo real y recibir
								notificaciones de soporte TI.
							</CardContent>
						</Card>

						<Card className="flex flex-col">
							<CardHeader className="pb-3">
								<CardTitle className="text-lg">Herramientas Disponibles</CardTitle>
							</CardHeader>
							<CardContent className="space-y-3">
								<Link
									to="/employee-signature"
									className="border-border hover:border-azul/40 hover:bg-muted/60 flex items-center gap-3 rounded-lg border p-3 transition-colors"
								>
									<div className="bg-azul/10 text-azul dark:bg-azul-300/15 dark:text-azul-300 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
										<FileSignature className="h-4 w-4" aria-hidden="true" />
									</div>
									<div className="min-w-0">
										<p className="text-foreground text-sm font-semibold">
											Firma Corporativa
										</p>
										<p className="text-muted-foreground text-xs">
											Genera y descarga tu firma de correo oficial.
										</p>
									</div>
								</Link>
								<Link
									to="/payment-schedules"
									className="border-border hover:border-azul/40 hover:bg-muted/60 flex items-center gap-3 rounded-lg border p-3 transition-colors"
								>
									<div className="bg-azul/10 text-azul dark:bg-azul-300/15 dark:text-azul-300 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
										<CalendarDays className="h-4 w-4" aria-hidden="true" />
									</div>
									<div className="min-w-0">
										<p className="text-foreground text-sm font-semibold">
											Calendario de Pagos
										</p>
										<p className="text-muted-foreground text-xs">
											Consulta las fechas de pago publicadas.
										</p>
									</div>
								</Link>
							</CardContent>
						</Card>
					</div>

					<Card>
						<CardHeader className="pb-3">
							<div className="flex items-center gap-2">
								<UserRound className="text-azul dark:text-azul-300 h-4 w-4" aria-hidden="true" />
								<CardTitle className="text-base">Detalles de la cuenta</CardTitle>
							</div>
						</CardHeader>
						<CardContent>
							<dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
								<div>
									<dt className="text-muted-foreground text-xs font-medium">
										Usuario
									</dt>
									<dd className="text-foreground font-semibold">
										{user?.userName ?? 'No disponible'}
									</dd>
								</div>
								<div>
									<dt className="text-muted-foreground text-xs font-medium">
										Correo electrónico
									</dt>
									<dd className="text-foreground truncate font-semibold">
										{user?.employee?.email ?? 'No registrado'}
									</dd>
								</div>
								<div>
									<dt className="text-muted-foreground text-xs font-medium">
										Tipo de cuenta
									</dt>
									<dd className="mt-0.5">
										<Badge variant="info-soft" size="sm">
											Portal
										</Badge>
									</dd>
								</div>
								<div>
									<dt className="text-muted-foreground text-xs font-medium">
										Último acceso
									</dt>
									<dd className="text-foreground font-semibold">
										{user?.lastLoginAt
											? formatDateTime(user.lastLoginAt)
											: 'Primera sesión'}
									</dd>
								</div>
							</dl>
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
