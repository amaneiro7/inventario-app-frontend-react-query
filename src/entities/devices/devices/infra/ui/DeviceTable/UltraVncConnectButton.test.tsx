import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { saveAs } from 'file-saver'
import { expectNoA11yViolations } from '@/test/a11y'
import { UltraVncConnectButton } from './UltraVncConnectButton'

vi.mock('file-saver', () => ({
	saveAs: vi.fn()
}))

describe('UltraVncConnectButton', () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	it('no renderiza nada cuando el feature flag está desactivado o faltan IP/hostname', () => {
		const { container: disabledContainer } = render(
			<UltraVncConnectButton ipAddress="192.168.10.25" computerName="PC-CAJA-05" />
		)
		expect(disabledContainer).toBeEmptyDOMElement()

		const { container: emptyContainer } = render(
			<UltraVncConnectButton enabled ipAddress={null} computerName="" />
		)
		expect(emptyContainer).toBeEmptyDOMElement()
	})

	it('renderiza botón accesible y descarga el archivo .vnc al hacer clic cuando está habilitado', async () => {
		const user = userEvent.setup()

		const { container } = render(
			<UltraVncConnectButton
				enabled
				ipAddress="192.168.10.25"
				computerName="PC-CAJA-05"
				serial="SN-900"
			/>
		)

		const button = screen.getByRole('button', {
			name: 'Conectar por UltraVNC a 192.168.10.25'
		})
		expect(button).toBeInTheDocument()

		await user.click(button)
		expect(saveAs).toHaveBeenCalledTimes(1)
		expect(vi.mocked(saveAs).mock.calls[0]?.[1]).toBe('PC-CAJA-05.vnc')

		await expectNoA11yViolations(container)
	})
})
