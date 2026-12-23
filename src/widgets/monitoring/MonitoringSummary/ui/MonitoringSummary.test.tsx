import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MonitoringSummary } from './MonitoringSummary'

describe('MonitoringSummary responsive layout', () => {
	it('usa grid responsivo sin min-w-fit para evitar desbordamiento horizontal en pantallas pequeñas', () => {
		render(
			<MonitoringSummary
				data={{ total: 20, online: 18, offline: 2 }}
				dataUpdatedAt={Date.now()}
				isError={false}
				isFetching={false}
				isLoading={false}
				error={null}
			/>
		)

		const summarySection = screen.getByRole('region', {
			name: 'Resumen del Estado de la Conectividad de la Red'
		})
		expect(summarySection.className).toContain('grid')
		expect(summarySection.className).toContain('sm:grid-cols-2')
		expect(summarySection.className).toContain('xl:grid-cols-4')
		expect(summarySection.innerHTML).not.toContain('min-w-fit')
	})
})
