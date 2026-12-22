import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { expectNoA11yViolations } from '@/test/a11y'
import { SIGNATURE_PLACEHOLDERS } from '../model/useSignatureData'
import { SignatureForm } from './SignatureForm'

describe('SignatureForm', () => {
	it('expone aria-label en Switches, alerta de validación accesible y cumple axe-core', async () => {
		const user = userEvent.setup()
		const handleChange = vi.fn()

		const { container } = render(
			<SignatureForm
				isFormValid={false}
				showErrors
				onChange={handleChange}
				data={{
					userName: 'amaneiro',
					name: 'Andres',
					lastName: 'Maneiro',
					isNameBold: false,
					cargo: 'Especialista',
					vicepresidenciaEjecutiva: 'Tecnología',
					vicepresidencia: 'Infraestructura',
					numbers: '0414-0000000',
					hasPhoneNumber: true,
					email: 'amaneiro@bnc.com.ve',
					hasEmail: true,
					address: 'Torre BNC',
					siteName: '',
					typeOfSite: TypeOfSiteOptions.ADMINISTRATIVE
				}}
				placeHolder={SIGNATURE_PLACEHOLDERS}
				errors={{}}
			/>
		)

		expect(screen.getByRole('alert')).toHaveTextContent(
			'Completa todos los campos obligatorios (*)'
		)

		const boldSwitch = screen.getByRole('switch', { name: 'Nombre en Negrita' })
		await user.click(boldSwitch)
		expect(handleChange).toHaveBeenCalledWith('isNameBold', true)

		expect(
			screen.getByRole('switch', { name: 'Incluir o excluir el número en la firma' })
		).toBeInTheDocument()
		expect(
			screen.getByRole('switch', { name: 'Incluir o excluir el correo en la firma' })
		).toBeInTheDocument()

		await expectNoA11yViolations(container)
	})
})
