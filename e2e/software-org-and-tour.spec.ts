import { expect, test } from '@playwright/test'
import { bootstrapMockSession } from './helpers/mockSession'

test.describe('Software Compliance, Organigrama jerárquico y tour driver.js', () => {
	test('Ficha de Equipo detecta faltantes obligatorios y ejecuta Aplicar estándar completo', async ({
		page
	}) => {
		let applyCalled = false

		await bootstrapMockSession(page, {
			onApiRequest: async (route, url, method) => {
				if (url.includes('/software-profiles/devices/dev-1/compliance')) {
					await route.fulfill({
						json: {
							deviceId: 'dev-1',
							cargoId: null,
							categoryId: '1',
							isCompliant: false,
							applicableProfiles: [
								{ id: 'prof-1', name: 'Perfil Base Estándar', isBaseDefault: true }
							],
							missingRequired: [
								{
									softwareId: 'sw-1',
									softwareName: 'Antivirus Corporativo',
									defaultLicenseId: null,
									isRequired: true,
									notes: null
								}
							],
							missingOptional: [],
							extraAssigned: []
						}
					})
					return true
				}
				if (url.includes('/software-profiles/devices/dev-1/apply') && method === 'POST') {
					applyCalled = true
					await route.fulfill({
						json: {
							deviceId: 'dev-1',
							profileIds: ['prof-1'],
							appliedSoftwareIds: ['sw-1'],
							skippedAlreadyAssignedCount: 0
						}
					})
					return true
				}
				return false
			}
		})

		await page.goto('/device/dev-1')
		await expect(page.getByText('1 obligatorios faltantes')).toBeVisible()
		await expect(page.getByText('Antivirus Corporativo')).toBeVisible()
		await page.getByRole('button', { name: 'Aplicar estándar completo' }).click()
		await expect.poll(() => applyCalled).toBe(true)
	})

	test('Organigrama ordena jefaturas por encima de técnicos y ejecuta tour driver.js', async ({
		page
	}) => {
		await bootstrapMockSession(page, {
			onApiRequest: async (route, url) => {
				if (url.includes('/employees')) {
					await route.fulfill({
						json: {
							data: [
								{
									id: 'emp-tec',
									name: 'Carlos',
									lastName: 'Técnico',
									userName: 'ctecnico',
									email: 'ctecnico@example.com',
									isStillWorking: true,
									cargo: { id: 'cargo-2', name: 'Técnico de Campo' },
									location: { id: 'loc-1', name: 'Agencia Centro' }
								},
								{
									id: 'emp-jefe',
									name: 'María',
									lastName: 'Jefa',
									userName: 'mjefa',
									email: 'mjefa@example.com',
									isStillWorking: true,
									cargo: { id: 'cargo-1', name: 'Jefe de Soporte' },
									location: { id: 'loc-1', name: 'Sede Principal' }
								}
							],
							info: { total: 2, page: 1, totalPage: 1 }
						}
					})
					return true
				}
				return false
			}
		})

		await page.goto('/organization')
		const jefeRow = page.getByText('María Jefa')
		const tecRow = page.getByText('Carlos Técnico')
		await expect(jefeRow).toBeVisible()
		await expect(tecRow).toBeVisible()

		const jefeBox = await jefeRow.boundingBox()
		const tecBox = await tecRow.boundingBox()
		expect(jefeBox && tecBox && jefeBox.y < tecBox.y).toBe(true)

		await page.getByRole('button', { name: 'Ayuda y guía rápida' }).click()
		await page
			.getByRole('menuitem', { name: /Guía de esta pantalla: Organigrama Empresarial/i })
			.click()
		await expect(page.locator('.inventory-driver-popover')).toBeVisible()
		await page.locator('.driver-popover-close-btn').click()
		await expect(page.locator('.inventory-driver-popover')).toBeHidden()
	})
})
