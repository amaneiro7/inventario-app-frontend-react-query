import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { TooltipProvider } from '@/shared/ui/Tooltip'
import { FormField } from './index'

describe('FormField', () => {
	it('asocia label, descripción y mensaje de error mediante aria-describedby y aria-invalid', async () => {
		const { container } = render(
			<TooltipProvider>
				<FormField
					label="Serial del equipo"
					required
					helpText="Código alfanumérico en la etiqueta"
					description="Debe coincidir con el inventario físico"
					error="El serial es obligatorio"
				>
					{controlProps => <input type="text" {...controlProps} />}
				</FormField>
			</TooltipProvider>
		)

		const input = screen.getByLabelText(/Serial del equipo/i)
		expect(input).toHaveAttribute('aria-invalid', 'true')
		expect(input).toBeRequired()

		const describedBy = input.getAttribute('aria-describedby')
		expect(describedBy).toContain('-description')
		expect(describedBy).toContain('-error')

		expect(screen.getByRole('alert')).toHaveTextContent('El serial es obligatorio')

		const helpBtn = await screen.findByRole('button', { name: 'Ayuda sobre Serial del equipo' })
		expect(helpBtn).toHaveAttribute('tabindex', '-1')

		await expectNoA11yViolations(container)
	})

	it('permite saltar del primer input al segundo con Tab sin detenerse en HelpTooltip', async () => {
		const user = userEvent.setup()

		render(
			<TooltipProvider>
				<div>
					<FormField label="Campo uno" helpText="Ayuda uno">
						{controlProps => <input type="text" {...controlProps} />}
					</FormField>
					<FormField label="Campo dos">
						{controlProps => <input type="text" {...controlProps} />}
					</FormField>
				</div>
			</TooltipProvider>
		)

		await screen.findByRole('button', { name: 'Ayuda sobre Campo uno' })
		const inputUno = screen.getByLabelText('Campo uno')
		const inputDos = screen.getByLabelText('Campo dos')

		inputUno.focus()
		expect(inputUno).toHaveFocus()

		await user.tab()
		expect(inputDos).toHaveFocus()
	})
})
