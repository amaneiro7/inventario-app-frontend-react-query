import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { IconButton } from './IconButton'

describe('IconButton', () => {
	it('expone aria-label, type=button por defecto y responde a click', async () => {
		const user = userEvent.setup()
		const handleClick = vi.fn()

		const { container } = render(
			<IconButton
				label="Cerrar panel"
				icon={<svg aria-hidden="true" />}
				onClick={handleClick}
			/>
		)

		const button = screen.getByRole('button', { name: 'Cerrar panel' })
		expect(button).toHaveAttribute('type', 'button')

		await user.click(button)
		expect(handleClick).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)
	})

	it('no ejecuta onClick cuando está deshabilitado', async () => {
		const user = userEvent.setup()
		const handleClick = vi.fn()

		render(
			<IconButton
				label="Eliminar"
				icon={<svg aria-hidden="true" />}
				disabled
				onClick={handleClick}
			/>
		)

		const button = screen.getByRole('button', { name: 'Eliminar' })
		expect(button).toBeDisabled()

		await user.click(button)
		expect(handleClick).not.toHaveBeenCalled()
	})
})
