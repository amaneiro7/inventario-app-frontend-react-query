import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { FormErrorBanner } from './FormErrorBanner'
import { FormPermissionBanner } from './FormPermissionBanner'

describe('FormErrorBanner y FormPermissionBanner', () => {
	it('renderizan alertas accesibles usando Alert del Design System', async () => {
		const { container } = render(
			<div>
				<FormErrorBanner message="No se pudo guardar el registro" />
				<FormPermissionBanner />
			</div>
		)

		const alerts = screen.getAllByRole('alert')
		expect(alerts).toHaveLength(2)
		expect(alerts[0]).toHaveTextContent('No se pudo guardar el registro')
		expect(alerts[1]).toHaveTextContent('Solo Lectura')

		await expectNoA11yViolations(container)
	})
})
