import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { Dialog, type ModalRef } from './Modal'
import { ConfirmationModal } from './ConfirmationModal'

describe('Dialog y ConfirmationModal', () => {
	it('abre y cierra mediante ref imperativo y restaura el foco previo', () => {
		const modalRef = createRef<ModalRef>()
		const trigger = document.createElement('button')
		trigger.textContent = 'Abrir'
		document.body.appendChild(trigger)
		trigger.focus()

		render(
			<Dialog ref={modalRef} ariaLabel="Confirmar acción" size="md">
				<ConfirmationModal
					title="Eliminar equipo"
					description="Esta acción no se puede deshacer."
					onCancel={() => modalRef.current?.handleClose()}
					onConfirm={vi.fn()}
				/>
			</Dialog>
		)

		modalRef.current?.handleOpen()
		const dialog = screen.getByRole('dialog', { name: 'Confirmar acción' })
		expect(dialog).toHaveAttribute('aria-modal', 'true')
		expect(dialog).toHaveAttribute('open')
		expect(dialog.className).toContain('max-w-lg')

		modalRef.current?.handleClose()
		expect(dialog).not.toHaveAttribute('open')
		expect(trigger).toHaveFocus()

		trigger.remove()
	})

	it('soporta modo controlado open/onOpenChange y ejecuta acciones en ConfirmationModal', async () => {
		const user = userEvent.setup()
		const handleOpenChange = vi.fn()
		const handleConfirm = vi.fn()
		const handleCancel = vi.fn()

		const { container } = render(
			<Dialog
				open
				onOpenChange={handleOpenChange}
				ariaLabelledBy="confirm-modal-title"
			>
				<ConfirmationModal
					titleId="confirm-modal-title"
					title="Confirmar traslado"
					description="¿Deseas continuar?"
					confirmText="Confirmar"
					cancelText="Cancelar"
					onConfirm={handleConfirm}
					onCancel={handleCancel}
				/>
			</Dialog>
		)

		expect(screen.getByRole('dialog', { name: 'Confirmar traslado' })).toHaveAttribute('open')

		await user.click(screen.getByRole('button', { name: 'Confirmar' }))
		expect(handleConfirm).toHaveBeenCalledTimes(1)

		await user.click(screen.getByRole('button', { name: 'Cancelar' }))
		expect(handleCancel).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)
	})
})
