import { Suspense, use, useRef, type JSX } from 'react'
import { Navigate } from 'react-router-dom'
import { AuthContext } from '@/app/providers/AuthContext'
import { useUserPermissions } from '@/features/auth/hook/useUserPermissions'
import { UserTypeEnum } from '@/entities/user/domain/value-objects/UserType'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { LogoutIcon } from '@/shared/ui/icon/LogoutIcon'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { Seo } from '@/shared/ui/Seo'

/**
 * `NoPermissionsPage`
 * @returns {JSX.Element}
 * @description Página 403. Muestra estado de autenticación correcta pero sin autorización.
 */
const NoPermissionsPage = (): JSX.Element => {
	const dialogExitRef = useRef<ModalRef>(null)
	const {
		auth: { logout, user, isLogged, userType }
	} = use(AuthContext)
	const { data } = useUserPermissions()
	const handleOpen = () => dialogExitRef.current?.handleOpen()
	const handleClose = () => dialogExitRef.current?.handleClose()
	const handleLogout = async () => {
		handleClose()
		logout()
	}

	if (!isLogged) {
		return <Navigate to={'/login'} />
	}

	if (isLogged && (userType === UserTypeEnum.PORTAL || data?.userType === UserTypeEnum.PORTAL)) {
		return <Navigate to="/portal" replace />
	}

	if (isLogged && data && data.permissions.length > 0) {
		return <Navigate to={'/'} />
	}

	const mailSubject = `Solicitud de Acceso - ${user?.userName || 'Usuario Nuevo'}`

	return (
		<>
			<Seo
				title="403 - Acceso Denegado"
				description="No tienes permisos para ver este contenido."
			/>
			<main className="bg-background text-foreground row-span-3 grid min-h-dvh place-items-center px-6 py-24 sm:py-32 lg:px-8">
				<div className="max-w-lg text-center">
					<Badge variant="danger-soft" size="lg">
						Error 403
					</Badge>

					<h1 className="text-foreground mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
						Acceso Denegado
					</h1>
					<div className="text-muted-foreground mt-6 space-y-3 text-base leading-7 text-pretty">
						<p>
							Tu cuenta ha sido creada, pero aún no tienes{' '}
							<strong className="text-foreground">roles ni permisos</strong> asignados
							en el sistema.
						</p>
						{user?.userName && (
							<div>
								<Badge variant="neutral" size="lg">
									Logueado como: {user.userName}
								</Badge>
							</div>
						)}
					</div>
					<p className="text-muted-foreground mt-6 text-sm">
						Si crees que esto es un error o necesitas acceso inmediato,
						<br />
						por favor contacta a tu supervisor o al administrador de TI.
					</p>
					<div className="mt-10 flex flex-wrap items-center justify-center gap-4">
						<Button
							aria-label="Botón para cerrar sesión del usuario"
							buttonSize="medium"
							color="blue"
							size="content"
							type="button"
							text="Cerrar Sesión"
							onClick={handleOpen}
							icon={<LogoutIcon width={20} className="aspect-square" aria-hidden />}
						/>
						<a
							href={`mailto:soporte@tuempresa.com?subject=${encodeURIComponent(mailSubject)}`}
							className="text-foreground hover:text-azul dark:hover:text-azul-300 text-sm font-semibold transition-colors"
						>
							Contactar soporte <span aria-hidden="true">&rarr;</span>
						</a>
					</div>
				</div>
			</main>
			<Suspense>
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

export default NoPermissionsPage
