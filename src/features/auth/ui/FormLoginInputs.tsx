import { Building2, KeyRound } from 'lucide-react'
import { useLogin } from '../model/useLogin'
import { Input } from '@/shared/ui/Input/Input'
import Button from '@/shared/ui/Button'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { LockIcon } from '@/shared/ui/icon/LockIcon'
import { UnlockIcon } from '@/shared/ui/icon/UnlockIcon'
import { MailIcon } from '@/shared/ui/icon/MailIcon'
import Typography from '@/shared/ui/Typography'
import { cn } from '@/shared/lib/utils'

export const FormLoginInputs = ({ greeting }: { greeting: string }) => {
	const {
		formData,
		isPasswordVisible,
		isLdapEnabled,
		loginMethod,
		handleMethodChange,
		errors,
		handleSubmit,
		handleChange,
		handleToggleViewPassword,
		isLoginLoading
	} = useLogin()
	return (
		<div className="animate-fade-in-left space-y-4">
			<Typography align="center" color="white" weight="semibold" variant="h2">
				Iniciar Sesión
			</Typography>

			<Typography align="center" color="white" variant="p">
				<>
					¡{greeting}, <strong>Bienvenido</strong>! <br /> Ingrese sus credenciales
				</>
			</Typography>

			{isLdapEnabled && (
				<div className="space-y-2">
					<fieldset className="grid grid-cols-2 gap-1 rounded-lg border border-white/15 bg-white/10 p-1">
						<legend className="sr-only">Método de autenticación</legend>
						<button
							type="button"
							aria-pressed={loginMethod === 'local'}
							onClick={() => handleMethodChange('local')}
							className={cn(
								'flex items-center justify-center gap-1.5 rounded-md px-2.5 py-2 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none',
								loginMethod === 'local'
									? 'text-azul-950 bg-white font-semibold shadow-xs'
									: 'text-white/85 hover:bg-white/10 hover:text-white'
							)}
						>
							<KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
							<span className="truncate">Acceso Local</span>
						</button>
						<button
							type="button"
							aria-pressed={loginMethod === 'ldap'}
							onClick={() => handleMethodChange('ldap')}
							className={cn(
								'flex items-center justify-center gap-1.5 rounded-md px-2.5 py-2 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none',
								loginMethod === 'ldap'
									? 'text-azul-950 bg-white font-semibold shadow-xs'
									: 'text-white/85 hover:bg-white/10 hover:text-white'
							)}
						>
							<Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
							<span className="truncate">Acceso Corporativo</span>
						</button>
					</fieldset>
					{loginMethod === 'ldap' && (
						<p className="text-center text-xs text-white/80">
							Usa tu usuario de red (AD) o correo corporativo.
						</p>
					)}
				</div>
			)}

			<form id="login" action="submit" onSubmit={handleSubmit}>
				<div
					className={cn(
						isLdapEnabled ? 'my-6 space-y-5 md:space-y-6' : 'my-10 space-y-6 md:space-y-8'
					)}
				>
					<Input
						id="login-userNameOrEmail"
						leftIcon={
							<MailIcon name="mailcon" className="aspect-square w-4 fill-black/60" />
						}
						label={
							loginMethod === 'ldap'
								? 'Usuario de red o Correo corporativo'
								: 'Usuario o Correo electrónico'
						}
						name="userNameOrEmail"
						type="text"
						autoComplete="username"
						onChange={handleChange}
						value={formData.userNameOrEmail}
						errorMessage={errors.userNameOrEmail}
						error={!!errors.userNameOrEmail}
						required
					/>
					<Input
						id="login-password"
						leftIcon={
							<LockIcon name="lockIcon" className="aspect-square w-4 fill-black/60" />
						}
						label="Contraseña"
						name="password"
						value={formData.password}
						type={isPasswordVisible ? 'text' : 'password'}
						autoComplete="current-password"
						onChange={handleChange}
						rightIconAriaLabel={
							isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'
						}
						errorMessage={errors.password}
						error={!!errors.password}
						required
						rightIcon={
							isPasswordVisible ? (
								<LockIcon
									name="lockIcon"
									className="aspect-square w-4 fill-black/60"
								/>
							) : (
								<UnlockIcon
									name="unLockIcon"
									className="aspect-square w-4 fill-black/60"
								/>
							)
						}
						onRightIconClick={handleToggleViewPassword}
					/>
				</div>
				<Button
					form="login"
					buttonSize="large"
					color="blue"
					size="full"
					disabled={isLoginLoading}
					text={isLoginLoading ? 'Iniciando...' : 'Ingresar'}
					type="submit"
					icon={isLoginLoading ? <CircleSpinningIcon width={20} /> : null}
				/>
			</form>
		</div>
	)
}
