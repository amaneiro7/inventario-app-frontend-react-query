import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import { Table } from './Table'
import { TableBody } from './TableBody'
import { TableCell } from './TableCell'
import { TableRow } from './TableRow'
import { TableScrollContainer } from './TableScrollContainer'

describe('Estados visuales de búsqueda y actualización en tablas', () => {
	it('TableScrollContainer no muestra barra ni pill cuando no está actualizando', () => {
		render(
			<TableScrollContainer isFetching={false} isStaleData={false}>
				<div>Contenido</div>
			</TableScrollContainer>
		)

		expect(screen.queryByRole('status')).toBeNull()
		expect(screen.queryByText('Buscando resultados...')).toBeNull()
	})

	it('TableScrollContainer muestra solo la barra de progreso en refresco en segundo plano', () => {
		render(
			<TableScrollContainer isFetching isStaleData={false}>
				<div>Contenido</div>
			</TableScrollContainer>
		)

		expect(screen.getByRole('status')).toBeInTheDocument()
		expect(document.querySelector('.table-progress-bar')).not.toBeNull()
		expect(document.querySelector('[aria-hidden="true"] span')).toBeNull()
	})

	it('TableScrollContainer muestra barra y pill flotante cuando los datos son obsoletos', () => {
		render(
			<TableScrollContainer isFetching isStaleData fetchingLabel="Buscando equipos...">
				<div>Contenido</div>
			</TableScrollContainer>
		)

		expect(screen.getByRole('status')).toBeInTheDocument()
		expect(screen.getAllByText('Buscando equipos...').length).toBeGreaterThanOrEqual(2)
	})

	it('Table aplica aria-busy, data-fetching y atenúa tbody solo cuando isFetching es true', () => {
		const { rerender, container } = render(
			<Table isFetching={false}>
				<TableBody>
					<TableRow>
						<TableCell size="small">Fila 1</TableCell>
					</TableRow>
				</TableBody>
			</Table>
		)

		const table = container.querySelector('table')
		expect(table?.getAttribute('aria-busy')).toBeNull()
		expect(table?.getAttribute('data-fetching')).toBeNull()
		expect(table?.className).not.toContain('[&>tbody]:opacity-50')

		rerender(
			<Table isFetching>
				<TableBody>
					<TableRow>
						<TableCell size="small">Fila 1</TableCell>
					</TableRow>
				</TableBody>
			</Table>
		)

		expect(table?.getAttribute('aria-busy')).toBe('true')
		expect(table?.getAttribute('data-fetching')).toBe('true')
		expect(table?.className).toContain('[&>tbody]:opacity-50')
	})

	it('TabsNav muestra "Actualizando..." únicamente cuando isFetching es true y no está en carga inicial', () => {
		const { rerender } = render(<TabsNav isLoading={false} isFetching={false} total={10} />)
		expect(screen.queryByText('Actualizando...')).toBeNull()

		rerender(<TabsNav isLoading isFetching total={10} />)
		expect(screen.queryByText('Actualizando...')).toBeNull()

		rerender(<TabsNav isLoading={false} isFetching total={10} />)
		expect(screen.getByText('Actualizando...')).toBeInTheDocument()
		expect(screen.getByRole('status')).toBeInTheDocument()
	})
})
