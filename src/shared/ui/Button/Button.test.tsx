import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import Button from './Button'

describe('Button', () => {
	it('renderiza texto accesible, dispara onClick y cumple reglas básicas de accesibilidad', async () => {
		const user = userEvent.setup()
		const handleClick = vi.fn()

		const { container } = render(
			<Button
				type="button"
				text="Guardar cambios"
				color="primary"
				size="content"
				buttonSize="medium"
				onClick={handleClick}
			/>
		)

		const button = screen.getByRole('button', { name: 'Guardar cambios' })
		expect(button).toBeInTheDocument()

		await user.click(button)
		expect(handleClick).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)
	})

	it('mantiene el nombre accesible cuando srOnly está activo y respeta disabled', async () => {
		const user = userEvent.setup()
		const handleClick = vi.fn()

		const { container } = render(
			<Button
				type="button"
				text="Eliminar registro"
				srOnly
				disabled
				color="danger"
				size="content"
				buttonSize="small"
				onClick={handleClick}
			/>
		)

		const button = screen.getByRole('button', { name: 'Eliminar registro' })
		expect(button).toBeDisabled()

		await user.click(button)
		expect(handleClick).not.toHaveBeenCalled()

		await expectNoA11yViolations(container)
	})
})
