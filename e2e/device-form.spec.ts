import { expect, test } from '@playwright/test'
import { bootstrapMockSession, DEFAULT_E2E_DEVICE } from './helpers/mockSession'

test.describe('Formulario de Equipos (RBAC inmutables y concurrencia 409)', () => {
	test('usuario sin permiso devices:edit-immutable-fields ve el serial en solo lectura', async ({
		page
	}) => {
		await bootstrapMockSession(page, {
			roleId: '2',
			permissions: ['devices:read-list', 'devices:read', 'devices:update']
		})

		await page.goto('/form/device/edit/dev-1')
		const serialInput = page.locator('input[name="serial"]')
		await expect(serialInput).toBeVisible()
		await expect(serialInput).toHaveValue('SNE2E001')
		await expect(serialInput).toHaveAttribute('readonly', '')
	})

	test('maneja conflicto HTTP 409 y permite recargar los datos del equipo', async ({ page }) => {
		const conflictDeviceId = '33333333-3333-4333-8333-333333333333'
		let deviceGetCount = 0

		await bootstrapMockSession(page, {
			onApiRequest: async (route, url, method) => {
				if (url.includes(`/devices/${conflictDeviceId}`) && method === 'GET') {
					deviceGetCount += 1
					await route.fulfill({
						json: {
							...DEFAULT_E2E_DEVICE,
							id: conflictDeviceId,
							observation:
								deviceGetCount > 1
									? 'Equipo actualizado por otro usuario'
									: DEFAULT_E2E_DEVICE.observation,
							version: deviceGetCount > 1 ? 3 : 2
						}
					})
					return true
				}
				if (url.includes(`/devices/${conflictDeviceId}`) && method === 'PATCH') {
					await route.fulfill({
						status: 409,
						json: {
							status: 'error',
							statusCode: 409,
							message:
								'El registro fue modificado por otro usuario. Recarga los datos antes de intentar guardar nuevamente.'
						}
					})
					return true
				}
				return false
			}
		})

		await page.goto(`/form/device/edit/${conflictDeviceId}`)
		const observationInput = page.getByRole('textbox', { name: 'Observación' })
		await expect(observationInput).toBeVisible()
		await observationInput.fill('Cambio local en conflicto')

		await page.getByRole('button', { name: /Guardar/i }).click()
		await expect(
			page.getByRole('alert').getByText(/El registro fue modificado por otro usuario/i)
		).toBeVisible()

		const reloadButton = page.getByRole('button', { name: 'Recargar datos' })
		await expect(reloadButton).toBeVisible()
		await reloadButton.click()

		await expect(observationInput).toHaveValue('Equipo actualizado por otro usuario')
	})
})
