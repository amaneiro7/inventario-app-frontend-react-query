import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { type EvaluationHardwareDashboardResponse } from '@/entities/devices/deviceEvaluation/domain/dto/EvaluationHardwareDashboard.dto'
import { expectNoA11yViolations } from '@/test/a11y'
import { UpgradePlanningSection } from './UpgradePlanningSection'

describe('UpgradePlanningSection', () => {
	it('calcula porcentajes, dispara filtros rápidos y cumple accesibilidad', async () => {
		const user = userEvent.setup()
		const handleApplyFilter = vi.fn()

		const summary = {
			total: 100,
			apto: 40,
			noApto: 60,
			isRamOk: 55,
			isDiskOk: 70,
			isProcessorOk: 75
		} as EvaluationHardwareDashboardResponse['summary']

		const rules = {
			minRamGb: 16,
			minDiskGb: 256
		} as EvaluationHardwareDashboardResponse['migrationRule']

		const { container } = render(
			<UpgradePlanningSection
				summary={summary}
				rules={rules}
				onApplyFilter={handleApplyFilter}
			/>
		)

		expect(screen.getByText('35%')).toBeInTheDocument()
		expect(screen.getByText('25%')).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'CPU OK + Falta RAM' }))
		expect(handleApplyFilter).toHaveBeenCalledWith({
			isProcessorApto: 'true',
			isRamApto: 'false',
			isApto: undefined,
			isDiskApto: undefined
		})

		await user.click(screen.getByRole('button', { name: 'CPU OK + Falta Disco' }))
		expect(handleApplyFilter).toHaveBeenCalledWith({
			isProcessorApto: 'true',
			isDiskApto: 'false',
			isApto: undefined,
			isRamApto: undefined
		})

		await expectNoA11yViolations(container)
	})
})
