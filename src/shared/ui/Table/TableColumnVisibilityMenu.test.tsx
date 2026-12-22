import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TableColumnVisibilityMenu } from './TableColumnVisibilityMenu'

describe('TableColumnVisibilityMenu', () => {
	const columns = [
		{ id: 'serial', label: 'Serial', alwaysVisible: true },
		{ id: 'brandId', label: 'Marca' },
		{ id: 'observation', label: 'Observaciones' }
	] as const

	it('abre el menú, oculta columnas opcionales y permite restaurar todas', async () => {
		const user = userEvent.setup()
		const toggleColumn = vi.fn()
		const resetColumns = vi.fn()

		render(
			<TableColumnVisibilityMenu
				columns={columns}
				isColumnVisible={id => id !== 'observation'}
				toggleColumn={toggleColumn}
				resetColumns={resetColumns}
				hiddenCount={1}
			/>
		)

		const trigger = screen.getByRole('button', { name: 'Configurar columnas visibles' })
		expect(trigger).toHaveTextContent('-1')

		await user.click(trigger)

		expect(screen.queryByRole('menuitem', { name: 'Serial' })).not.toBeInTheDocument()
		await user.click(screen.getByRole('menuitem', { name: 'Marca' }))
		expect(toggleColumn).toHaveBeenCalledWith('brandId')

		await user.click(screen.getByRole('menuitem', { name: 'Mostrar todas' }))
		expect(resetColumns).toHaveBeenCalledTimes(1)
	})
})
