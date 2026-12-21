import { Suspense } from 'react'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { type HistoryDto } from '@/entities/history/domain/dto/History.dto'
import { HistoryActionTypes } from '@/entities/history/domain/value-object/HistoryAction'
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
})
