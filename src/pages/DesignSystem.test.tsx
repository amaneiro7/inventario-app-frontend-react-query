import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import DesignSystem from './DesignSystem'

describe('DesignSystem', () => {
	it('renderiza catálogo de tokens y componentes sin violaciones de accesibilidad', async () => {
		const { container } = render(
			<MemoryRouter>
				<DesignSystem />
			</MemoryRouter>
		)

		expect(screen.getByText('Design System — Catálogo de Componentes')).toBeInTheDocument()
		expect(screen.getByText('Tokens Semánticos (Claro / Oscuro)')).toBeInTheDocument()
		await expectNoA11yViolations(container)
	})
})
