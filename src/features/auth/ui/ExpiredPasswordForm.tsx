import { memo } from 'react'
import { useExpiredPasswordChange } from '../model/useExpiredPasswordChange'
import { Input } from '@/shared/ui/Input/Input'
import Button from '@/shared/ui/Button'
import { KeyRound } from 'lucide-react'
import Typography from '@/shared/ui/Typography'
import { PasswordPolicyWidget } from '@/widgets/PasswordPolicyWidget'

export const ExpiredPasswordForm = memo(({ deleteTempToken }: { deleteTempToken: () => void }) => {
	const { formData, errors, isSubmitting, handleChange, handleSubmit } =
		useExpiredPasswordChange()
	return (
		<div className="animate-fade-in-right space-y-4">
			<Typography align="center" color="white" weight="semibold" variant="h2">
				Actualizar Contraseña
			</Typography>

			<Typography align="left" color="white" variant="p">
				Tu contraseña ha expirado. Por favor, crea una nueva contraseña.
			</Typography>
			<form
				id="update-expired-password"
				action="submit"
				onSubmit={handleSubmit}
				autoComplete="new-password"
			>
				<div className="my-10 space-y-6 md:space-y-8">
					<Input
						id="new-password"
						label="Nueva Contraseña"
						name="newPassword"
						type="password"
						value={formData.newPassword}
						onChange={e => handleChange('newPassword', e.target.value)}
						error={!!errors.newPassword}
						errorMessage={errors.newPassword}
						required
						transform
						placeholder="**********"
						autoComplete="new-password"
					/>
					<Input
						id="confirm-password"
						label="Confirmar Nueva Contraseña"
						name="reTypePassword"
						type="password"
						value={formData.reTypePassword}
						onChange={e => handleChange('reTypePassword', e.target.value)}
						error={!!errors.reTypePassword}
						errorMessage={errors.reTypePassword}
						required
						transform
						placeholder="**********"
						autoComplete="new-password"
					/>
					<PasswordPolicyWidget
						passwordValue={formData.newPassword}
						className="bg-white"
					/>
				</div>
				<div className="flex flex-col items-center justify-center gap-4">
					<Button
						form="update-expired-password"
						buttonSize="medium"
						color="blue"
						size="content"
						disabled={isSubmitting}
						text={isSubmitting ? 'Actualizando...' : 'Actualizar Contraseña'}
						type="submit"
						icon={<KeyRound className="h-5 w-5" aria-hidden="true" />}
					/>
					<div className="text-center">
						<Button
							type="button"
							color="ghost"
							size="content"
							buttonSize="small"
							text="← Volver al login"
							className="text-white hover:bg-white/10 hover:text-white"
							onClick={() => {
								deleteTempToken()
							}}
						/>
					</div>
				</div>
			</form>
		</div>
	)
})

ExpiredPasswordForm.displayName = 'ExpiredPasswordForm'
