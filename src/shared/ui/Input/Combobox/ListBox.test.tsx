import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { Combobox } from './index'

describe('Combobox loading indicator', () => {
	it('muestra Cargando... cuando está cargando sin opciones previas', () => {
		render(
			<Combobox
				id="test-combo-empty"
				label="Modelo"
				name="modelId"
				value=""
				loading
				searchField={false}
				options={[]}
				onChangeValue={vi.fn()}
			/>
		)

		expect(screen.getByText('Cargando...')).toBeInTheDocument()
	})

	it('mantiene las opciones previas visibles y muestra indicador de actualización mientras hace refetch', async () => {
		const options: Array<{ id: string; name: string }> = [
			{ id: '1', name: 'Latitude 5440' },
			{ id: '2', name: 'ThinkPad T14' }
		]
		const { container } = render(
			<Combobox
				id="test-combo-refetch"
				label="Modelo"
				name="modelId"
				value=""
				loading
				searchField={false}
				options={options as Array<{ id: string }>}
				onChangeValue={vi.fn()}
			/>
		)

		expect(screen.getByRole('status')).toHaveTextContent('Cargando resultados...')
		expect(screen.getByText('Latitude 5440')).toBeInTheDocument()
		expect(screen.getByText('ThinkPad T14')).toBeInTheDocument()

		await expectNoA11yViolations(container)
	})
})
