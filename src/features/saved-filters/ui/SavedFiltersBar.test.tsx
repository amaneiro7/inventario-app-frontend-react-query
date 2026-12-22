import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { SavedFiltersBar } from './SavedFiltersBar'

describe('SavedFiltersBar', () => {
	beforeEach(() => {
		localStorage.clear()
	})

	it('mantiene reservado su espacio incluso sin filtros activos ni vistas guardadas para evitar layout shift', async () => {
		const { container } = render(
			<SavedFiltersBar
				scope="computer"
				routePath="/list/computer"
				query={{}}
				onApply={vi.fn()}
			/>
		)

		expect(
			screen.getByRole('region', { name: 'Vistas de filtros guardadas' })
		).toBeInTheDocument()
		expect(
			screen.getByText('Aplica algún filtro para guardar una vista rápida.')
		).toBeInTheDocument()
		expect(screen.queryByRole('button', { name: 'Guardar vista' })).not.toBeInTheDocument()

		await expectNoA11yViolations(container)
	})

	it('guarda, aplica y elimina vistas frecuentes cumpliendo accesibilidad', async () => {
		const user = userEvent.setup()
		const onApply = vi.fn()

		const { container } = render(
			<SavedFiltersBar
				scope="computer"
				routePath="/list/computer"
				query={{ statusId: '1', categoryId: '5', pageNumber: 2 }}
				onApply={onApply}
			/>
		)

		await user.click(screen.getByRole('button', { name: 'Guardar vista' }))
		await user.type(
			screen.getByRole('textbox', { name: 'Nombre de la vista de filtros' }),
			'PCs en uso'
		)
		await user.click(screen.getByRole('button', { name: 'Confirmar guardado de vista' }))

		const applyButton = screen.getByRole('button', { name: 'PCs en uso' })
		expect(applyButton).toBeInTheDocument()

		await user.click(applyButton)
		expect(onApply).toHaveBeenCalledWith({ statusId: '1', categoryId: '5' })

		await expectNoA11yViolations(container)

		await user.click(screen.getByRole('button', { name: 'Eliminar vista PCs en uso' }))
		expect(screen.queryByRole('button', { name: 'PCs en uso' })).not.toBeInTheDocument()
	})
})
