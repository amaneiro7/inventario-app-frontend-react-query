import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { createEmptyInstallationControlData } from '../model/buildInstallationControlHtml'
import { InstallationControlFields } from './InstallationControlFields'

function ControlledFields() {
	const [data, setData] = useState(() => createEmptyInstallationControlData('Andres Maneiro'))
	return (
		<InstallationControlFields data={data} onChange={setData} allowEditEquipmentRows={true} />
	)
}

describe('InstallationControlFields', () => {
	it('permite agregar/eliminar filas de equipos con controles accesibles y CompactInput', async () => {
		const user = userEvent.setup()
		const { container } = render(<ControlledFields />)

		const analystInput = screen.getByLabelText('Analista responsable')
		expect(analystInput).toHaveValue('Andres Maneiro')
		expect(screen.getAllByLabelText(/Descripción fila/)).toHaveLength(1)

		await user.click(screen.getByRole('button', { name: 'Agregar fila' }))
		expect(screen.getAllByLabelText(/Descripción fila/)).toHaveLength(2)

		const secondRowInput = screen.getByLabelText('Descripción fila 2')
		await user.type(secondRowInput, 'Laptop Lenovo')
		expect(secondRowInput).toHaveValue('Laptop Lenovo')

		await expectNoA11yViolations(container)

		await user.click(screen.getByRole('button', { name: 'Eliminar fila 1' }))
		expect(screen.getAllByLabelText(/Descripción fila/)).toHaveLength(1)
		expect(screen.getByLabelText('Descripción fila 1')).toHaveValue('Laptop Lenovo')
	})
})
