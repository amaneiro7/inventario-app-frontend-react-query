import { Suspense } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TooltipProvider } from '@/shared/ui/Tooltip'
import { expectNoA11yViolations } from '@/test/a11y'
import { OperatingSystemInputs } from './OperatingSystemInputs'
import { initialOperatingSystemState } from '../reducers/operatingSystemFormReducer'

vi.mock('../../../operatingSystemFamily/infra/ui/OperatingSystemFamilyComboBox', () => ({
	OperatingSystemFamilyCombobox: ({
		value,
		handleChange,
		readonly
	}: {
		value?: string
		handleChange: (name: string, value: string | number) => void
		readonly?: boolean
	}) => (
		<div className="w-full">
			<label htmlFor="os-family-mock">Sistema Operativo</label>
			<select
				id="os-family-mock"
				value={value ?? ''}
				disabled={readonly}
				onChange={event => handleChange('operatingSystemFamilyId', event.target.value)}
			>
				<option value="">Seleccionar</option>
				<option value="fam-win">Windows</option>
				<option value="fam-linux">Linux</option>
			</select>
		</div>
	)
}))

vi.mock('../hook/useGetAllOperatingSystem', () => ({
	useGetAllOperatingSystem: () => ({
		data: {
			data: [{ id: 'os-1', name: 'Windows 11 Pro 23H2' }]
		},
		isLoading: false,
		isError: false,
		refetch: vi.fn()
	})
}))

describe('OperatingSystemInputs', () => {
	const handleChange = vi.fn()

	beforeEach(() => {
		vi.clearAllMocks()
	})

	it('renderiza todos los campos de versión de sistema operativo sin textos de procesador y cumple axe-core', async () => {
		const user = userEvent.setup()

		const { container } = render(
			<TooltipProvider>
				<main>
					<h1>Registrar Versión de Sistema Operativo</h1>
					<Suspense fallback={null}>
						<OperatingSystemInputs
							formData={initialOperatingSystemState.formData}
							errors={initialOperatingSystemState.errors}
							required={initialOperatingSystemState.required}
							disabled={initialOperatingSystemState.disabled}
							isLoading={false}
							canEdit
							handleChange={handleChange}
						/>
					</Suspense>
				</main>
			</TooltipProvider>
		)

		const familySelect = await screen.findByLabelText('Sistema Operativo')
		expect(screen.queryByText(/procesador/i)).not.toBeInTheDocument()

		await user.selectOptions(familySelect, 'fam-win')
		expect(handleChange).toHaveBeenCalledWith('operatingSystemFamilyId', 'fam-win')

		await user.type(screen.getByLabelText(/Nombre de la versión/i), 'Windows 11')
		expect(handleChange).toHaveBeenCalledWith('name', expect.any(String))

		await user.type(screen.getByLabelText(/^Versión/i), '23H2')
		expect(handleChange).toHaveBeenCalledWith('version', expect.any(String))

		await user.type(screen.getByLabelText(/Build Number/i), '22631')
		expect(handleChange).toHaveBeenCalledWith('buildNumber', expect.any(String))

		await expectNoA11yViolations(container)
	})
})
