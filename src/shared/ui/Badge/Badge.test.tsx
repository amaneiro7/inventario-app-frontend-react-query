import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { Badge } from './index'
import { Chip } from '../Chip'
import { Tag } from '../Tag'

describe('Badge, Chip y Tag', () => {
	it('renderiza Badge con variantes semánticas y botón eliminar accesible', async () => {
		const user = userEvent.setup()
		const handleRemove = vi.fn()

		const { container } = render(
			<Badge variant="success-soft" onRemove={handleRemove}>
				Activo
			</Badge>
		)

		expect(screen.getByText('Activo')).toBeInTheDocument()
		const removeBtn = screen.getByRole('button', { name: 'Eliminar Activo' })
		expect(removeBtn).toHaveAttribute('type', 'button')

		await user.click(removeBtn)
		expect(handleRemove).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)
	})

	it('usa texto oscuro sobre variante amarillo y delega Chip hacia Badge', async () => {
		const user = userEvent.setup()
		const handleDelete = vi.fn()

		const { container } = render(
			<div>
				<Badge variant="amarillo">Pendiente</Badge>
				<Chip label="Serial: ABC-123" onDelete={handleDelete} />
				<Tag backgroundColor="amarillo" color="white" iconText="Disponible" />
			</div>
		)

		const badgeText = screen.getByText('Pendiente')
		expect(badgeText.parentElement?.className).toContain('text-slate-950')

		const tagEl = screen.getByText('Disponible')
		expect(tagEl.className).toContain('text-slate-950')

		const chipRemove = screen.getByRole('button', { name: 'Eliminar Serial: ABC-123' })
		await user.click(chipRemove)
		expect(handleDelete).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)
	})
})
