import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { SettingArrayInput } from './SettingArrayInput'

describe('SettingArrayInput', () => {
	it('agrega y elimina dominios mediante Design System sin violaciones de accesibilidad', async () => {
		const user = userEvent.setup()
		const handleChange = vi.fn()

		const { container } = render(
			<SettingArrayInput value="['bnc.com.ve','banco.local']" onChange={handleChange} />
		)

		expect(screen.getByText('bnc.com.ve')).toBeInTheDocument()
		expect(screen.getByText('banco.local')).toBeInTheDocument()

		await user.type(screen.getByLabelText('Agregar nuevo dominio'), 'nuevo.local')
		await user.click(screen.getByRole('button', { name: 'Agregar dominio' }))

		expect(handleChange).toHaveBeenCalledWith("['bnc.com.ve','banco.local','nuevo.local']")

		await user.click(screen.getByRole('button', { name: 'Eliminar dominio bnc.com.ve' }))
		expect(handleChange).toHaveBeenCalledWith("['banco.local']")

		await expectNoA11yViolations(container)
	})
})
