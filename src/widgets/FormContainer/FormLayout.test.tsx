import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { FormLayout } from './FormLayout'

describe('FormLayout', () => {
	it('renderiza banners de borrador local, conflicto y solo lectura cumpliendo A11y', async () => {
		const user = userEvent.setup()
		const onRestoreDraft = vi.fn()
		const onDiscardDraft = vi.fn()
		const onSubmitErrorAction = vi.fn()

		const { container } = render(
			<MemoryRouter>
				<FormLayout
					id="device-123"
					url="/form/device/add"
					description="Editar equipo"
					isAddForm={false}
					canEdit={false}
					submitError="El registro fue modificado por otro usuario."
					submitErrorActionLabel="Recargar datos"
					onSubmitErrorAction={onSubmitErrorAction}
					hasDraft
					draftSavedAt="2026-12-21T18:00:00.000Z"
					onRestoreDraft={onRestoreDraft}
					onDiscardDraft={onDiscardDraft}
					handleSubmit={vi.fn()}
				>
					<div>Campos del formulario</div>
				</FormLayout>
			</MemoryRouter>
		)

		expect(
			screen.getByText('El registro fue modificado por otro usuario.')
		).toBeInTheDocument()
		expect(screen.getByText(/Borrador local disponible/i)).toBeInTheDocument()
		expect(screen.getByText(/Solo Lectura/i)).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Restaurar borrador' }))
		expect(onRestoreDraft).toHaveBeenCalledTimes(1)

		await user.click(screen.getByRole('button', { name: 'Descartar' }))
		expect(onDiscardDraft).toHaveBeenCalledTimes(1)

		await user.click(screen.getByRole('button', { name: 'Recargar datos' }))
		expect(onSubmitErrorAction).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)
	})
})
