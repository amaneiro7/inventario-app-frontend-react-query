import { memo } from 'react'
import { MainEmployeeInfo } from './Components/MainEmployeeInfo'
import { AdditionalEmployeeInfo } from './Components/AdditionalEmployeeInfo'
import {
	type Action,
	type EmployeeErrors,
	type DefaultEmployee,
	type EmployeeRequired,
	type EmployeeDisabled,
	type Helpers
} from '@/entities/employee/employee/infra/reducers/employeeFormReducer'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'

interface EmployeeInputsProps {
	formData: DefaultEmployee
	helpers: Helpers
	errors: EmployeeErrors
	required: EmployeeRequired
	isLoading: boolean
	canEdit: boolean
	canEditImmutableFields?: boolean
	disabled: EmployeeDisabled
	mode: FormMode
	handleChange: (name: Action['type'], value: any) => void
	handleAddPhones: ({ type }: { type: 'addPhone' | 'addExtension' }) => void
	handleClearFirstPhone: ({
		type,
		index
	}: {
		type: 'clearPhone' | 'clearExtension'
		index: number
	}) => void
	handlePhoneChange: ({
		type,
		index,
		value
	}: {
		type: 'phoneNumero' | 'phoneOperadora' | 'extensionNumero' | 'extensionOperadora'
		index: number
		value: string
	}) => void
	handleRemovePhones: ({
		type,
		index
	}: {
		type: 'removePhone' | 'removeExtension'
		index: number
	}) => void
}

export const EmployeeInputs = memo(
	({
		errors,
		required,
		disabled,
		formData,
		mode,
		isLoading,
		canEdit,
		canEditImmutableFields = false,
		helpers,
		handleChange,
		handleAddPhones,
		handleClearFirstPhone,
		handlePhoneChange,
		handleRemovePhones
	}: EmployeeInputsProps) => {
		return (
			<div className="flex flex-col gap-4">
				<div className="grid grid-cols-2 gap-5">
					<MainEmployeeInfo
						allowedDomains={helpers.allowedDomains}
						userName={formData.userName}
						type={formData.type}
						isStillWorking={formData.isStillWorking}
						name={formData.name}
						lastName={formData.lastName}
						email={formData.email}
						employeeCode={formData.employeeCode}
						cedula={formData.cedula}
						nationality={formData.nationality}
						mode={mode}
						canEdit={canEdit}
						canEditImmutableFields={canEditImmutableFields}
						isLoading={isLoading}
						userNameRequired={required.userName}
						typeRequired={required.type}
						nameRequired={required.name}
						lastNameRequired={required.lastName}
						emailRequired={required.email}
						employeeCodeRequired={required.employeeCode}
						cedulaRequired={required.cedula}
						userNameDisabled={disabled.userName}
						typeDisabled={disabled.type}
						nameDisabled={disabled.name}
						lastNameDisabled={disabled.lastName}
						emailDisabled={disabled.email}
						employeeCodeDisabled={disabled.employeeCode}
						cedulaDisabled={disabled.cedula}
						nationalityDisabled={disabled.nationality}
						userNameError={errors.userName}
						nameError={errors.name}
						lastNameError={errors.lastName}
						emailError={errors.email}
						employeeCodeError={errors.employeeCode}
						cedulaError={errors.cedula}
						typeError={errors.type}
						isInitialEmployeeCodeEmpty={formData.isInitialEmployeeCodeEmpty}
						isInitialCedulaEmpty={formData.isInitialCedulaEmpty}
						isInitialNationalityEmpty={formData.isInitialNationalityEmpty}
						handleChange={handleChange}
					/>
					<AdditionalEmployeeInfo
						handleAddPhones={handleAddPhones}
						handleChange={handleChange}
						handleClearFirstPhone={handleClearFirstPhone}
						handleRemovePhones={handleRemovePhones}
						handlePhoneChange={handlePhoneChange}
						canEdit={canEdit}
						isLoading={isLoading}
						locationId={formData.locationId}
						unidadId={formData.unidadId}
						cargoId={formData.cargoId}
						phone={formData.phone}
						phoneSegments={helpers.phoneSegments}
						extension={formData.extension}
						extensionSegments={helpers.extensionSegments}
						locationIdRequired={required.locationId}
						unidadIdRequired={required.unidadId}
						cargoIdRequired={required.cargoId}
						locationIdDisabled={disabled.locationId}
						unidadIdDisabled={disabled.unidadId}
						cargoIdDisabled={disabled.cargoId}
					/>
				</div>
			</div>
		)
	}
)

EmployeeInputs.displayName = 'EmployeeInputs'
