import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { Alert, AlertDescription, AlertTitle } from './index'

describe('Alert', () => {
	it('renderiza variantes semánticas con role=alert sin violaciones de accesibilidad', async () => {
		const { container } = render(
			<div className="space-y-2">
				<Alert variant="warning">
					<AlertTitle>Atención</AlertTitle>
					<AlertDescription>
						Al reasignar el equipo principal se actualizarán los periféricos vinculados.
					</AlertDescription>
				</Alert>
				<Alert variant="success">
					<AlertTitle>Guardado</AlertTitle>
					<AlertDescription>Cambios aplicados correctamente.</AlertDescription>
				</Alert>
			</div>
		)

		const alerts = screen.getAllByRole('alert')
		expect(alerts).toHaveLength(2)
		expect(alerts[0].className).toContain('bg-status-warning-soft')
		expect(alerts[1].className).toContain('bg-status-success-soft')

		await expectNoA11yViolations(container)
	})
})
