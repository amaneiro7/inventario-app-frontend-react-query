import { Suspense } from 'react'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { type HistoryDto } from '@/entities/history/domain/dto/History.dto'
import { HistoryActionTypes } from '@/entities/history/domain/value-object/HistoryAction'
import { ChangeDisplay } from './ChangeDisplay'
import { TableHistory } from './TableHistory'

vi.mock('@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody', () => ({
	useTableGenericDeviceBody: () => ({
		dialogRef: { current: null },
		selectedDevice: null,
		handleViewDetails: vi.fn(),
		handleCloseModal: vi.fn()
	})
}))

describe('TableHistory', () => {
	it('renderiza eventos polimórficos incluso cuando device y user son null', async () => {
		const histories: HistoryDto[] = [
			{
				id: 'h-1',
				entityType: 'SOFTWARE',
				entityId: 'sw-1',
				deviceId: null,
				userId: null,
				employeeId: null,
				action: HistoryActionTypes.CREATE,
				oldData: {},
				newData: { name: 'GLPI Agent' },
				device: null,
				user: null,
				employee: null,
				createdAt: '2026-06-15T12:00:00.000Z',
				updatedAt: '2026-06-15T12:00:00.000Z'
			}
		]

		render(
			<MemoryRouter>
				<table>
					<tbody>
						<Suspense fallback={null}>
							<TableHistory histories={histories} isError={false} />
						</Suspense>
					</tbody>
				</table>
			</MemoryRouter>
		)

		expect(await screen.findByText('Sistema')).toBeInTheDocument()
		expect(await screen.findByText('GLPI Agent')).toBeInTheDocument()
		expect(await screen.findByText('Software')).toBeInTheDocument()
	})

	it('muestra etiqueta (Eliminado) y sublabel cuando targetEntity.exists es false', async () => {
		const histories: HistoryDto[] = [
			{
				id: 'h-del',
				entityType: 'ACCESS_POLICY',
				entityId: 'ap-9',
				deviceId: null,
				userId: null,
				employeeId: null,
				action: HistoryActionTypes.DELETE,
				oldData: {},
				newData: {},
				device: null,
				user: null,
				employee: null,
				targetEntity: {
					id: 'ap-9',
					entityType: 'ACCESS_POLICY',
					label: 'Política Sucursal Centro',
					sublabel: 'Rol Técnico',
					exists: false
				},
				createdAt: '2026-06-15T12:00:00.000Z',
				updatedAt: '2026-06-15T12:00:00.000Z'
			}
		]

		render(
			<MemoryRouter>
				<table>
					<tbody>
						<Suspense fallback={null}>
							<TableHistory histories={histories} isError={false} />
						</Suspense>
					</tbody>
				</table>
			</MemoryRouter>
		)

		expect(await screen.findByText('Política Sucursal Centro')).toBeInTheDocument()
		expect(await screen.findByText('(Eliminado)')).toBeInTheDocument()
		expect(await screen.findByText('Rol Técnico')).toBeInTheDocument()
	})

	it('renderiza cambios con arreglos de nombres legibles y etiquetas mapeadas', () => {
		render(
			<ChangeDisplay
				action={HistoryActionTypes.UPDATE}
				changes={{
					allowedCategoryIds: {
						oldValue: ['Laptops', 'Escritorio'],
						newValue: null
					}
				}}
			/>
		)

		expect(screen.getByText('Categorías permitidas:')).toBeInTheDocument()
		expect(screen.getByText('Laptops, Escritorio')).toBeInTheDocument()
		expect(screen.getByText('Sin asignar')).toBeInTheDocument()
	})
})
