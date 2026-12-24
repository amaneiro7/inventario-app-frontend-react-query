import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Table } from './Table'
import { TableBody } from './TableBody'
import { TableCell } from './TableCell'
import { TableCellOpenIcon } from './TableCellOpenIcon'
import { TableHead } from './TableHead'
import { TableHeader } from './TableHeader'
import { TablePageWrapper } from './TablePageWrapper'
import { TableRow } from './TableRow'

describe('Table container queries y columna sticky de acciones', () => {
	it('TablePageWrapper activa @container y min-w-0 para responder al ancho real junto al Sidebar', () => {
		const { container } = render(
			<TablePageWrapper>
				<div>Contenido</div>
			</TablePageWrapper>
		)

		const wrapper = container.firstElementChild
		expect(wrapper).not.toBeNull()
		expect(wrapper?.className).toContain('@container')
		expect(wrapper?.className).toContain('min-w-0')
	})

	it('TableHead y TableCellOpenIcon fijan la columna de acciones a la derecha sin overflow-hidden en table', () => {
		const onOpen = vi.fn()
		const { container } = render(
			<TablePageWrapper>
				<div className="w-full overflow-x-auto">
					<Table resizable>
						<TableHeader>
							<TableRow>
								<TableHead size="small">Nombre</TableHead>
								<TableHead stickyRight size="xSmall" width={64}>
									Acciones
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							<TableRow>
								<TableCell size="small">Equipo 1</TableCell>
								<TableCellOpenIcon index={2} onClick={onOpen} />
							</TableRow>
						</TableBody>
					</Table>
				</div>
			</TablePageWrapper>
		)

		const table = container.querySelector('table')
		expect(table?.className).not.toContain('overflow-hidden')
		expect(table?.className).toContain('table-fixed')

		const actionsHead = screen.getByRole('columnheader', { name: 'Acciones' })
		expect(actionsHead.className).toContain('sticky')
		expect(actionsHead.className).toContain('right-0')

		const actionsCell = screen.getByRole('button', { name: 'Ver Detalles' }).closest('td')
		expect(actionsCell?.getAttribute('data-sticky-right')).toBe('true')
		expect(actionsCell?.className).toContain('sticky')
		expect(actionsCell?.className).toContain('right-0')
	})
})
