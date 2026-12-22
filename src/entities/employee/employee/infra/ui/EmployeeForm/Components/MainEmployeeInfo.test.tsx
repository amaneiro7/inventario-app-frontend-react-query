import { Suspense } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Nationalities } from '@/entities/employee/employee/domain/value-object/EmployeeNationality'
import { EmployeeTypes } from '@/entities/employee/employee/domain/value-object/EmployeeType'
import { MainEmployeeInfo } from './MainEmployeeInfo'

vi.mock('@/entities/employee/employee/infra/ui/EmployeeTypeComboBox', () => ({
	EmployeeTypeCombobox: () => <div data-testid="employee-type-combobox" />
}))

vi.mock('@/shared/ui/HelpTooltip', () => ({
	HelpTooltip: () => null
}))

const baseProps = {
	userName: 'jdoe',
	type: EmployeeTypes.REGULAR,
	isStillWorking: true,
	name: 'Juan',
	lastName: 'Pérez',
	email: 'jdoe@empresa.com',
	employeeCode: 1234,
	isInitialEmployeeCodeEmpty: false,
	isInitialCedulaEmpty: false,
	isInitialNationalityEmpty: false,
	cedula: 12345678,
	nationality: Nationalities.V,
	allowedDomains: ['empresa.com'],
	mode: 'edit' as const,
	userNameRequired: true,
	typeRequired: true,
	nameRequired: true,
	lastNameRequired: true,
	emailRequired: true,
	employeeCodeRequired: true,
	cedulaRequired: true,
	userNameDisabled: false,
	typeDisabled: false,
	nameDisabled: false,
	lastNameDisabled: false,
	emailDisabled: false,
	employeeCodeDisabled: false,
	cedulaDisabled: false,
	nationalityDisabled: false,
	userNameError: '',
	nameError: '',
	lastNameError: '',
	emailError: '',
	employeeCodeError: '',
	cedulaError: '',
	typeError: '',
	handleChange: vi.fn(),
	isLoading: false,
	canEdit: true
}

describe('MainEmployeeInfo', () => {
	it('bloquea userName y campos críticos existentes en edición cuando falta permiso employees:edit-immutable-fields', async () => {
		render(
			<Suspense fallback={null}>
				<MainEmployeeInfo {...baseProps} canEditImmutableFields={false} />
			</Suspense>
		)

		expect(await screen.findByLabelText(/Usuario/i)).toHaveAttribute('readonly')
		expect(screen.getByLabelText(/Código de empleado/i)).toHaveAttribute('readonly')
		expect(screen.getByLabelText(/Cédula de Identidad/i)).toHaveAttribute('readonly')
		expect(screen.getByLabelText('Nacionalidad')).toBeDisabled()
	})

	it('permite editar campos críticos vacíos inicialmente aunque falte permiso, y desbloquea todo si tiene permiso', async () => {
		const { rerender } = render(
			<Suspense fallback={null}>
				<MainEmployeeInfo
					{...baseProps}
					isInitialEmployeeCodeEmpty
					isInitialCedulaEmpty
					isInitialNationalityEmpty
					canEditImmutableFields={false}
				/>
			</Suspense>
		)

		expect(await screen.findByLabelText(/Usuario/i)).toHaveAttribute('readonly')
		expect(screen.getByLabelText(/Código de empleado/i)).not.toHaveAttribute('readonly')
		expect(screen.getByLabelText(/Cédula de Identidad/i)).not.toHaveAttribute('readonly')
		expect(screen.getByLabelText('Nacionalidad')).not.toBeDisabled()

		rerender(
			<Suspense fallback={null}>
				<MainEmployeeInfo {...baseProps} canEditImmutableFields />
			</Suspense>
		)

		expect(screen.getByLabelText(/Usuario/i)).not.toHaveAttribute('readonly')
		expect(screen.getByLabelText(/Código de empleado/i)).not.toHaveAttribute('readonly')
		expect(screen.getByLabelText(/Cédula de Identidad/i)).not.toHaveAttribute('readonly')
		expect(screen.getByLabelText('Nacionalidad')).not.toBeDisabled()
	})
})
