import { lazy, memo, Suspense, useMemo } from 'react'
import { EmployeeCedula } from '@/entities/employee/employee/domain/value-object/EmployeeCedula'
import { Nationalities } from '@/entities/employee/employee/domain/value-object/EmployeeNationality'
import Typography from '@/shared/ui/Typography'
import { Input } from '@/shared/ui/Input/Input'
import { Checkbox } from '@/shared/ui/Checkbox'
import {
	type EmployeeDisabled,
	type EmployeeErrors,
	type EmployeeRequired,
	type Action,
	type DefaultEmployee,
	type Helpers
} from '@/entities/employee/employee/infra/reducers/employeeFormReducer'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { EmployeeUserEmailInput } from './EmployeeUserEmailInput'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'

const EmployeeTypeCombobox = lazy(() =>
	import('@/entities/employee/employee/infra/ui/EmployeeTypeComboBox').then(m => ({
		default: m.EmployeeTypeCombobox
	}))
)
const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface MainEmployeeInfoProps {
	userName: DefaultEmployee['userName']
	type: DefaultEmployee['type']
	isStillWorking: DefaultEmployee['isStillWorking']
	name: DefaultEmployee['name']
	lastName: DefaultEmployee['lastName']
	email: DefaultEmployee['email']
	employeeCode: DefaultEmployee['employeeCode']
	isInitialEmployeeCodeEmpty: DefaultEmployee['isInitialEmployeeCodeEmpty']
	isInitialCedulaEmpty: DefaultEmployee['isInitialCedulaEmpty']
	isInitialNationalityEmpty: DefaultEmployee['isInitialNationalityEmpty']
	cedula: DefaultEmployee['cedula']
	nationality: DefaultEmployee['nationality']
	allowedDomains?: Helpers['allowedDomains']
	mode: FormMode
	userNameRequired: EmployeeRequired['userName']
	typeRequired: EmployeeRequired['type']
	nameRequired: EmployeeRequired['name']
	lastNameRequired: EmployeeRequired['lastName']
	emailRequired: EmployeeRequired['email']
	employeeCodeRequired: EmployeeRequired['employeeCode']
	cedulaRequired: EmployeeRequired['cedula']
	userNameDisabled: EmployeeDisabled['userName']
	typeDisabled: EmployeeDisabled['type']
	nameDisabled: EmployeeDisabled['name']
	lastNameDisabled: EmployeeDisabled['lastName']
	emailDisabled: EmployeeDisabled['email']
	employeeCodeDisabled: EmployeeDisabled['employeeCode']
	cedulaDisabled: EmployeeDisabled['cedula']
	nationalityDisabled: EmployeeDisabled['nationality']
	userNameError: EmployeeErrors['userName']
	nameError: EmployeeErrors['name']
	lastNameError: EmployeeErrors['lastName']
	emailError: EmployeeErrors['email']
	employeeCodeError: EmployeeErrors['employeeCode']
	cedulaError: EmployeeErrors['cedula']
	typeError: EmployeeErrors['type']
	handleChange: (name: Action['type'], value: any) => void
	isLoading: boolean
	canEdit: boolean
	canEditImmutableFields?: boolean
}

/**
 * `MainEmployeeInfo` is a memoized functional component that renders the main input fields
 * for employee information, including username, type, employment status, name, last name, email,
 * employee code, and national identification number (cedula) with nationality selection.
 */
export const MainEmployeeInfo = memo(
	({
		userName,
		type,
		isStillWorking,
		name,
		lastName,
		email,
		employeeCode,
		isInitialEmployeeCodeEmpty,
		isInitialCedulaEmpty,
		isInitialNationalityEmpty,
		cedula,
		nationality,
		mode,
		allowedDomains = [],
		userNameRequired,
		typeRequired,
		nameRequired,
		lastNameRequired,
		emailRequired,
		employeeCodeRequired,
		cedulaRequired,
		userNameDisabled,
		typeDisabled,
		nameDisabled,
		lastNameDisabled,
		emailDisabled,
		employeeCodeDisabled,
		nationalityDisabled,
		cedulaDisabled,
		userNameError,
		nameError,
		lastNameError,
		emailError,
		employeeCodeError,
		cedulaError,
		typeError,
		isLoading,
		canEdit,
		canEditImmutableFields = false,
		handleChange
	}: MainEmployeeInfoProps) => {
		const nacionalities = useMemo(() => {
			return Object.values(Nationalities).flatMap(opt => ({ id: opt }))
		}, [])

		const hasDomains = useMemo(
			() => allowedDomains && allowedDomains.length > 0,
			[allowedDomains]
		)

		const isModeEdit = mode === 'edit'
		const lockImmutableFields = isModeEdit && !canEditImmutableFields

		const isUserNameReadonly = !canEdit || lockImmutableFields

		const isEmployeeCodeReadonly = useMemo(() => {
			return !canEdit || (lockImmutableFields && !isInitialEmployeeCodeEmpty)
		}, [lockImmutableFields, canEdit, isInitialEmployeeCodeEmpty])

		const isCedulaReadonly = useMemo(() => {
			return !canEdit || (lockImmutableFields && !isInitialCedulaEmpty)
		}, [lockImmutableFields, canEdit, isInitialCedulaEmpty])

		const isNationalityReadonly = useMemo(() => {
			return (
				!canEdit ||
				nationalityDisabled ||
				(lockImmutableFields && !isInitialNationalityEmpty)
			)
		}, [lockImmutableFields, canEdit, nationalityDisabled, isInitialNationalityEmpty])

		return (
			<div className="flex flex-col gap-2 rounded-lg border border-gray-400 p-8 pt-4">
				<Typography color="azul" variant="h5">
					Información principal del usuario
				</Typography>
				<div className="flex items-start gap-2">
					<Input
						id="employee-userName"
						value={userName ?? ''}
						name="userName"
						label="Usuario"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('userName', e.target.value)
						}
						isLoading={isLoading}
						readOnly={isUserNameReadonly}
						error={!!userNameError}
						errorMessage={userNameError}
						required={userNameRequired}
						disabled={userNameDisabled}
					/>
					<HelpTooltip text="Nombre de usuario único en el dominio corporativo (requiere permiso especial para modificarse tras la creación)." />
				</div>
				<div className="flex items-start gap-2">
					<EmployeeTypeCombobox
						value={type}
						handleChange={(_name, value) => handleChange('type', value)}
						name="type"
						mode="form"
						formMode={mode}
						required={typeRequired}
						disabled={typeDisabled}
						error={typeError}
						readonly={isModeEdit || !canEdit}
						isLoading={isLoading}
					/>
					<HelpTooltip text="Tipo de relación o perfil del usuario (Empleado, Servicio, Genérico, etc.)." />
				</div>
				<div className="flex items-center gap-2">
					<Checkbox
						value={isStillWorking}
						name="isStillWorking"
						disabled={mode === 'add' || !canEdit}
						text="¿Esta trabajando actualmente?"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('isStillWorking', e.target.checked)
						}
					/>
					<HelpTooltip text="Indica si el colaborador continúa activo en la empresa; desmarcarlo cuando egrese." />
				</div>
				<Typography color="azul" variant="h5">
					Datos del usuario
				</Typography>
				<div className="gap-4 md:flex md:flex-row">
					<Input
						id="employee-name"
						value={name ?? ''}
						name="name"
						isLoading={isLoading}
						readOnly={!canEdit}
						label="Nombres"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('name', e.target.value)
						}
						error={!!nameError}
						errorMessage={nameError}
						required={nameRequired}
						disabled={nameDisabled}
					/>
					<Input
						id="employee-lastName"
						value={lastName ?? ''}
						isLoading={isLoading}
						readOnly={!canEdit}
						name="lastName"
						label="Apellidos"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('lastName', e.target.value)
						}
						error={!!lastNameError}
						errorMessage={lastNameError}
						required={lastNameRequired}
						disabled={lastNameDisabled}
					/>
				</div>
				{hasDomains ? (
					<Suspense fallback={<InputFallback />}>
						<EmployeeUserEmailInput
							email={email ?? ''}
							isLoading={isLoading}
							allowedDomains={allowedDomains}
							canEdit={canEdit}
							handleChange={handleChange}
							emailRequired={emailRequired}
							emailDisabled={emailDisabled}
							emailError={emailError}
						/>
					</Suspense>
				) : (
					<Input
						id="employee-email"
						value={email ?? ''}
						name="email"
						isLoading={isLoading}
						readOnly={!canEdit}
						label="Correo electrónico"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('email', e.target.value)
						}
						error={!!emailError}
						errorMessage={emailError}
						required={emailRequired}
						disabled={emailDisabled}
					/>
				)}
				<div className="gap-4 md:grid md:grid-cols-2">
					<div className="flex items-start gap-2">
						<Input
							id="employeeCode"
							value={employeeCode ?? ''}
							name="employeeCode"
							label="Código de empleado"
							isLoading={isLoading}
							type="number"
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('employeeCode', e.target.value)
							}
							min={1}
							readOnly={isEmployeeCodeReadonly}
							error={!!employeeCodeError}
							errorMessage={employeeCodeError}
							required={employeeCodeRequired}
							disabled={employeeCodeDisabled}
						/>
						<HelpTooltip text="Número de ficha o código interno asignado por Talento Humano." />
					</div>

					<div className="flex items-start gap-2">
						<Input
							id="cedula"
							value={cedula ?? ''}
							name="cedula"
							label="Cédula de Identidad"
							isLoading={isLoading}
							type="number"
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('cedula', e.target.value)
							}
							error={!!cedulaError}
							errorMessage={cedulaError}
							required={cedulaRequired}
							disabled={cedulaDisabled}
							min={EmployeeCedula.MIN}
							max={EmployeeCedula.MAX}
							readOnly={isCedulaReadonly}
							selectInput={
								<select
									aria-label="Nacionalidad"
									value={nationality ?? ''}
									onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
										handleChange('nationality', e.target.value)
									}
									className="leftIcon appearance-none focus:outline-hidden"
									disabled={isNationalityReadonly}
								>
									<option hidden value="default">
										Nacionalidad
									</option>
									{nacionalities.map(op => (
										<option key={op.id} value={op.id}>
											{op.id}
										</option>
									))}
								</select>
							}
						/>
						<HelpTooltip text="Selecciona la nacionalidad (V/E) e ingresa el número de documento sin puntos ni guiones." />
					</div>
				</div>
			</div>
		)
	}
)

MainEmployeeInfo.displayName = 'MainEmployeeInfo'
