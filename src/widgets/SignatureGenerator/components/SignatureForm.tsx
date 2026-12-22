import { memo } from 'react'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/shared/ui/Alert'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import Typography from '@/shared/ui/Typography'
import { Input } from '@/shared/ui/Input/Input'
import { Switch } from '@/shared/ui/Switch'
import {
	type SignaturePlaceHolders,
	type SignatureData,
	type SignatureErrors
} from '../model/useSignatureData'

interface SignatureFormProps {
	data: SignatureData
	errors: SignatureErrors
	placeHolder: SignaturePlaceHolders
	isFormValid: boolean
	showErrors?: boolean
	onChange: (field: keyof SignatureData, value: string | boolean) => void
}

export const SignatureForm = memo(
	({
		data,
		isFormValid,
		showErrors = true,
		placeHolder,
		errors,
		onChange
	}: SignatureFormProps) => {
		const isAgencySite = data.typeOfSite === TypeOfSiteOptions.AGENCY
		return (
			<DetailsBoxWrapper>
				<Typography color="azul" variant="h3" as="h2" className="dark:text-azul-300">
					Datos de la Firma
				</Typography>
				<div className="space-y-4">
					{/* Información personal */}
					<Typography color="azul" variant="h5" as="h3" className="dark:text-azul-300">
						Información personal
					</Typography>
					<div className="flex flex-row gap-4">
						<Input
							id="signature-name"
							label="Nombre"
							name="name"
							required
							transform
							value={data.name}
							placeholder={placeHolder.name}
							onChange={e => onChange('name', e.target.value)}
							error={!!errors.name}
							errorMessage={errors.name}
						/>

						<Input
							id="signature-lastName"
							label="Apellido"
							name="lastName"
							required
							transform
							value={data.lastName}
							placeholder={placeHolder.lastName}
							onChange={e => onChange('lastName', e.target.value)}
							error={!!errors.lastName}
							errorMessage={errors.lastName}
						/>
						<Switch
							aria-label="Nombre en Negrita"
							title="Nombre en Negrita"
							checked={data.isNameBold}
							onCheckedChange={checked => onChange('isNameBold', checked)}
						/>
					</div>
					<Input
						id="signature-cargo"
						label="Cargo"
						name="cargo"
						required
						transform
						value={data.cargo}
						placeholder={placeHolder.cargo}
						onChange={e => onChange('cargo', e.target.value)}
						error={!!errors.cargo}
						errorMessage={errors.cargo}
					/>

					<Input
						id="signature-vicepresidencia-ejecutiva"
						label="Vicepresidencia Ejecutiva"
						name="vicepresidenciaEjecutiva"
						required
						transform
						value={data.vicepresidenciaEjecutiva}
						placeholder={placeHolder.vicepresidenciaEjecutiva}
						onChange={e => onChange('vicepresidenciaEjecutiva', e.target.value)}
						error={!!errors.vicepresidenciaEjecutiva}
						errorMessage={errors.vicepresidenciaEjecutiva}
					/>
					{!isAgencySite && (
						<Input
							id="signature-vicepresidencia"
							label="Vicepresidencia"
							name="vicepresidencia"
							required
							transform
							value={data.vicepresidencia}
							placeholder={placeHolder.vicepresidencia}
							onChange={e => onChange('vicepresidencia', e.target.value)}
							error={!!errors.vicepresidencia}
							errorMessage={errors.vicepresidencia}
						/>
					)}

					{isAgencySite && (
						<Input
							id="signature-siteName"
							label="Agencia"
							name="siteName"
							transform
							required
							value={data.siteName}
							placeholder={placeHolder.siteName}
							onChange={e => onChange('siteName', e.target.value)}
							error={!!errors.siteName}
							errorMessage={errors.siteName}
						/>
					)}
				</div>
				<div className="space-y-4">
					{/* Información de contacto */}
					<Typography color="azul" variant="h5" as="h3" className="dark:text-azul-300">
						Información de contacto
					</Typography>
					<div className="flex flex-row gap-4">
						<Input
							id="signature-numbers"
							label="Teléfono"
							name="numbers"
							required
							transform
							value={data.numbers}
							placeholder={placeHolder.numbers}
							onChange={e => onChange('numbers', e.target.value)}
							error={!!errors.numbers}
							errorMessage={errors.numbers}
						/>
						<Switch
							aria-label="Incluir o excluir el número en la firma"
							checked={data.hasPhoneNumber}
							title="Incluir o excluir el número en la firma"
							onCheckedChange={checked => onChange('hasPhoneNumber', checked)}
						/>
					</div>
					<div className="flex flex-row gap-4">
						<Input
							id="signature-email"
							label="Correo electrónico"
							name="email"
							required
							transform
							value={data.email}
							placeholder={placeHolder.email}
							onChange={e => onChange('email', e.target.value)}
							error={!!errors.email}
							errorMessage={errors.email}
						/>
						<Switch
							aria-label="Incluir o excluir el correo en la firma"
							checked={data.hasEmail}
							title="Incluir o excluir el correo en la firma"
							onCheckedChange={checked => onChange('hasEmail', checked)}
						/>
					</div>
					<Input
						id="signature-address"
						label="Dirección"
						name="address"
						required
						transform
						value={data.address}
						placeholder={placeHolder.address}
						onChange={e => onChange('address', e.target.value)}
						error={!!errors.address}
						errorMessage={errors.address}
					/>
				</div>
				{/* Contenedor para el mensaje de error con altura fija para evitar layout shift */}
				<div className="flex min-h-1.5 justify-center" aria-live="polite">
					{!isFormValid && showErrors && (
						<Alert variant="destructive" className="w-fit py-2">
							<AlertCircle className="h-4 w-4" aria-hidden="true" />
							<AlertDescription>
								Completa todos los campos obligatorios (*)
							</AlertDescription>
						</Alert>
					)}
				</div>
			</DetailsBoxWrapper>
		)
	}
)

SignatureForm.displayName = 'SignatureForm'
