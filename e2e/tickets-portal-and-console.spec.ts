import { expect, test, type Route } from '@playwright/test'
import { bootstrapMockSession } from './helpers/mockSession'

const PORTAL_ONLY_PERMISSIONS = [
	'ticket-catalog:read-portal',
	'tickets:read-own',
	'tickets:create'
]

const HELPDESK_N1_PERMISSIONS = [
	'ticket-catalog:read-portal',
	'ticket-catalog:read-list',
	'tickets:read-own',
	'tickets:read-list',
	'tickets:read',
	'tickets:create',
	'tickets:create-on-behalf',
	'tickets:update',
	'tickets:redirect',
	'tickets:comment-internal',
	'tickets:manage-cross-unit'
]

const RESOLVER_TECH_PERMISSIONS = [
	'ticket-catalog:read-portal',
	'ticket-catalog:read-list',
	'tickets:read-own',
	'tickets:read-list',
	'tickets:read',
	'tickets:create',
	'tickets:claim',
	'tickets:update',
	'tickets:resolve',
	'tickets:comment-internal'
]

const COORDINATOR_PERMISSIONS = [
	...RESOLVER_TECH_PERMISSIONS,
	'tickets:assign',
	'tickets:approve',
	'tickets:redirect',
	'tickets:cancel',
	'tickets:read-dashboard'
]

const MOCK_CATALOG_AREAS = [
	{
		id: 'area-ti',
		code: 'TI',
		name: 'Tecnología e Infraestructura',
		isActive: true,
		version: 1,
		categories: [
			{
				id: 'cat-vpn',
				areaId: 'area-ti',
				name: 'Conectividad y VPN',
				isActive: true,
				defaultUnidadId: 'uni-1',
				version: 1,
				templates: [
					{
						id: 'tpl-vpn',
						categoryId: 'cat-vpn',
						name: 'Falla de acceso VPN',
						description: 'Problemas para conectar al cliente VPN corporativo',
						type: 'INCIDENT',
						defaultPriority: 'MEDIUM',
						routingMode: 'FIXED_UNIT',
						defaultUnidadId: 'uni-1',
						requiresDevice: false,
						requiresLocation: false,
						requiresApproval: false,
						allowSelfUnitCreation: true,
						allowSelfClaim: true,
						allowFirstContactResolution: true,
						visibilityScope: 'ALL_USERS',
						isActive: true,
						formSchema: [],
						suggestedManualIds: [],
						suggestedKnownErrorIds: [],
						version: 1
					}
				]
			}
		]
	}
]

function createMockTicketDetail(overrides: Record<string, unknown> = {}) {
	return {
		id: 'ticket-e2e-1',
		code: 'TK-2026-00001',
		title: 'Error de conexión VPN',
		description: 'El cliente VPN muestra timeout al autenticar.',
		type: 'INCIDENT',
		priority: 'MEDIUM',
		status: 'OPEN',
		slaStatus: 'ON_TRACK',
		slaDueAt: '2026-12-31T20:00:00.000Z',
		responseDueAt: '2026-12-31T16:00:00.000Z',
		autoCloseAt: null,
		csatExpiresAt: null,
		csatRating: null,
		csatComment: null,
		resolutionSummary: null,
		requesterUserId: 'user-e2e-1',
		affectedEmployeeId: 'emp-e2e-1',
		assignedUnidadId: 'uni-1',
		assignedToUserId: null,
		locationId: 'loc-1',
		locationDetail: 'Piso 2',
		contactPhone: '0212-5550101',
		deviceId: null,
		customFields: {},
		version: 1,
		createdAt: '2026-12-31T12:00:00.000Z',
		updatedAt: '2026-12-31T12:00:00.000Z',
		area: { id: 'area-ti', name: 'Tecnología e Infraestructura', code: 'TI' },
		category: { id: 'cat-vpn', name: 'Conectividad y VPN' },
		template: {
			id: 'tpl-vpn',
			name: 'Falla de acceso VPN',
			allowSelfClaim: true,
			allowFirstContactResolution: true
		},
		requester: { id: 'user-e2e-1', userName: 'usuario.e2e' },
		affectedEmployee: {
			id: 'emp-e2e-1',
			name: 'Usuario',
			lastName: 'E2E',
			userName: 'usuario.e2e'
		},
		assignedUnidad: { id: 'uni-1', name: 'Soporte Técnico' },
		assignedTo: null,
		location: { id: 'loc-1', name: 'Sede Principal' },
		approvals: [],
		comments: [
			{
				id: 'cmt-public',
				body: 'Estamos revisando tu caso.',
				isInternal: false,
				createdAt: '2026-12-31T12:10:00.000Z',
				author: { id: 'user-tech-1', userName: 'tecnico.ti' }
			},
			{
				id: 'cmt-internal',
				body: 'Nota interna: revisar concentrador VPN.',
				isInternal: true,
				createdAt: '2026-12-31T12:15:00.000Z',
				author: { id: 'user-tech-1', userName: 'tecnico.ti' }
			}
		],
		attachments: [],
		checklist: [],
		activities: [],
		...overrides
	}
}

async function handleCommonTicketMocks(
	route: Route,
	url: string,
	method: string,
	ticketsStore: Record<string, ReturnType<typeof createMockTicketDetail>>
): Promise<boolean> {
	if (url.includes('/ticket-catalog/portal') && method === 'GET') {
		await route.fulfill({ json: { data: { areas: MOCK_CATALOG_AREAS } } })
		return true
	}
	if (url.includes('/ticket-catalog') && method === 'GET') {
		await route.fulfill({
			json: { data: { areas: MOCK_CATALOG_AREAS, routingRules: [] } }
		})
		return true
	}
	if (url.includes('/tickets/context/my-assets') && method === 'GET') {
		await route.fulfill({
			json: {
				data: {
					employee: {
						id: 'emp-e2e-1',
						name: 'Usuario',
						lastName: 'E2E',
						locationId: 'loc-1',
						extension: ['0212-5550101'],
						phone: []
					},
					myDevices: [],
					locationDevices: []
				}
			}
		})
		return true
	}
	if (url.includes('/tickets/context/lookup-locations') && method === 'GET') {
		await route.fulfill({
			json: {
				data: [
					{
						id: 'loc-1',
						name: 'Sede Principal',
						siteName: 'Torre Principal',
						cityName: 'Caracas',
						stateName: 'Distrito Capital'
					}
				]
			}
		})
		return true
	}
	if (url.includes('/tickets/dashboard') && method === 'GET') {
		await route.fulfill({
			json: {
				data: {
					period: { from: null, to: null },
					totals: {
						total: 1,
						pendingApproval: 0,
						open: 1,
						inProgress: 0,
						waitingUser: 0,
						resolved: 0,
						closed: 0,
						cancelled: 0
					},
					sla: {
						onTrack: 1,
						atRisk: 0,
						breached: 0,
						paused: 0,
						met: 0,
						complianceRatePercent: 100
					},
					csat: { responses: 0, averageRating: null, distribution: {} },
					fcr: { resolvedTotal: 0, resolvedByFirstContact: 0, fcrRatePercent: 0 },
					avgResolutionMinutes: null,
					byStatus: [{ status: 'OPEN', count: 1 }],
					byPriority: [{ priority: 'MEDIUM', count: 1 }],
					byArea: [],
					byUnidad: [],
					topTemplates: []
				}
			}
		})
		return true
	}

	const ticketDetailMatch = url.match(/\/tickets\/([^/?]+)(?:\?.*)?$/)
	if (
		ticketDetailMatch &&
		method === 'GET' &&
		!url.includes('/tickets/context/') &&
		!url.includes('/tickets/dashboard')
	) {
		const id = ticketDetailMatch[1]
		const ticket = ticketsStore[id] ?? Object.values(ticketsStore)[0]
		await route.fulfill({ json: { data: ticket } })
		return true
	}

	if (/\/tickets(?:\?.*)?$/.test(url) && method === 'GET') {
		const list = Object.values(ticketsStore)
		await route.fulfill({
			json: {
				data: list,
				info: { total: list.length, page: 1, totalPage: 1 }
			}
		})
		return true
	}

	return false
}

test.describe('Tickets — Portal y Consola por Permisos', () => {
	test('Portal estándar: crea solicitud, oculta notas internas/consola y permite confirmar cierre', async ({
		page
	}) => {
		let createdPayload: Record<string, unknown> | null = null
		let closedVersion: unknown = null

		const resolvedTicket = createMockTicketDetail({
			id: 'ticket-portal-1',
			code: 'TK-2026-00010',
			status: 'RESOLVED',
			resolutionSummary: 'Perfil VPN restablecido.',
			autoCloseAt: '2027-01-05T12:00:00.000Z',
			comments: [
				{
					id: 'cmt-public',
					body: 'Ya puedes probar la conexión VPN.',
					isInternal: false,
					createdAt: '2026-12-31T12:10:00.000Z',
					author: { id: 'user-tech-1', userName: 'tecnico.ti' }
				}
			]
		})
		const ticketsStore: Record<string, ReturnType<typeof createMockTicketDetail>> = {
			'ticket-portal-1': resolvedTicket
		}

		await bootstrapMockSession(page, {
			roleId: '8',
			userType: 'PORTAL',
			permissions: PORTAL_ONLY_PERMISSIONS,
			onApiRequest: async (route, url, method) => {
				if (url.endsWith('/tickets') && method === 'POST') {
					createdPayload = route.request().postDataJSON() as Record<string, unknown>
					await route.fulfill({ status: 201, json: { data: resolvedTicket } })
					return true
				}
				if (url.includes('/tickets/ticket-portal-1/close') && method === 'POST') {
					closedVersion = route.request().postDataJSON()
					ticketsStore['ticket-portal-1'] = {
						...resolvedTicket,
						status: 'CLOSED',
						version: 2
					}
					await route.fulfill({ json: { data: ticketsStore['ticket-portal-1'] } })
					return true
				}
				return handleCommonTicketMocks(route, url, method, ticketsStore)
			}
		})

		await page.goto('/portal')
		await expect(page.getByText('Mis Solicitudes de Soporte')).toBeVisible()
		await expect(page.getByRole('button', { name: 'Cola de unidad' })).toHaveCount(0)
		await expect(page.getByRole('button', { name: 'Dashboard SLA' })).toHaveCount(0)

		await page.getByRole('button', { name: 'Nueva Solicitud' }).click()
		await page.getByRole('button', { name: /Falla de acceso VPN/i }).click()

		await expect(page.locator('#ticket-contact-phone')).toHaveValue('Ext. 0212-5550101')
		await page.locator('#ticket-title').fill('Sin acceso a VPN desde casa')
		await page
			.locator('#ticket-description')
			.fill('Al intentar conectar aparece error de autenticación en el cliente.')
		await page.getByRole('button', { name: 'Enviar solicitud' }).click()

		await expect.poll(() => createdPayload).not.toBeNull()
		expect(createdPayload).toMatchObject({
			templateId: 'tpl-vpn',
			title: 'Sin acceso a VPN desde casa'
		})

		await expect(page.getByText('TK-2026-00010')).toBeVisible()
		await expect(page.getByText('Nota interna:')).toHaveCount(0)
		await expect(page.getByRole('button', { name: 'Confirmar cierre' })).toBeVisible()
		await expect(page.getByRole('button', { name: 'Reabrir' })).toBeVisible()

		await page.getByRole('button', { name: 'Confirmar cierre' }).click()
		await expect.poll(() => closedVersion).toEqual({ version: 1 })
	})

	test('Helpdesk N1 en Portal: ve consola sin inventario ni Dashboard SLA y respeta restricciones de triage', async ({
		page
	}) => {
		const ticket = createMockTicketDetail({
			id: 'ticket-hd-1',
			code: 'TK-2026-00020',
			status: 'OPEN'
		})
		const ticketsStore = { 'ticket-hd-1': ticket }

		await bootstrapMockSession(page, {
			roleId: '8',
			userType: 'PORTAL',
			permissions: HELPDESK_N1_PERMISSIONS,
			onApiRequest: async (route, url, method) =>
				handleCommonTicketMocks(route, url, method, ticketsStore)
		})

		await page.goto('/portal')
		await expect(page.getByRole('button', { name: 'Cola de unidad' })).toBeVisible()
		await expect(page.getByRole('button', { name: 'Todos' })).toBeVisible()
		await expect(page.getByRole('button', { name: 'Dashboard SLA' })).toHaveCount(0)

		await page.getByText('TK-2026-00020').click()
		await expect(page.getByRole('button', { name: 'Redirigir' })).toBeVisible()
		await expect(page.locator('#console-inline-priority')).toBeDisabled()

		await expect(page.getByRole('button', { name: 'Tomar caso' })).toHaveCount(0)
		await expect(page.getByRole('button', { name: 'Asignar' })).toHaveCount(0)
		await expect(page.getByRole('button', { name: 'Pausar SLA' })).toHaveCount(0)
		await expect(page.getByRole('button', { name: 'Resolver' })).toHaveCount(0)
		await expect(page.getByRole('button', { name: 'Aprobar' })).toHaveCount(0)
	})

	test('Técnico resolutor en Consola TI: toma y resuelve caso con allowSelfClaim y bloquea autoasignación si allowSelfClaim=false', async ({
		page
	}) => {
		let claimBody: unknown = null
		let resolveBody: unknown = null

		const selfClaimable = createMockTicketDetail({
			id: 'ticket-tech-1',
			code: 'TK-2026-00030',
			status: 'OPEN',
			assignedToUserId: null,
			template: {
				id: 'tpl-vpn',
				name: 'Falla de acceso VPN',
				allowSelfClaim: true,
				allowFirstContactResolution: true
			}
		})
		const lockedClaim = createMockTicketDetail({
			id: 'ticket-tech-2',
			code: 'TK-2026-00031',
			title: 'Solicitud restringida a coordinador',
			status: 'OPEN',
			assignedToUserId: null,
			template: {
				id: 'tpl-restricted',
				name: 'Acceso privilegiado',
				allowSelfClaim: false,
				allowFirstContactResolution: true
			}
		})

		const ticketsStore: Record<string, ReturnType<typeof createMockTicketDetail>> = {
			'ticket-tech-1': selfClaimable,
			'ticket-tech-2': lockedClaim
		}

		await bootstrapMockSession(page, {
			roleId: '2',
			userType: 'STAFF',
			permissions: RESOLVER_TECH_PERMISSIONS,
			onApiRequest: async (route, url, method) => {
				if (url.includes('/tickets/ticket-tech-1/claim') && method === 'POST') {
					claimBody = route.request().postDataJSON()
					ticketsStore['ticket-tech-1'] = {
						...ticketsStore['ticket-tech-1'],
						status: 'IN_PROGRESS',
						assignedToUserId: 'user-e2e-1',
						assignedTo: { id: 'user-e2e-1', userName: 'usuario.e2e' },
						version: 2
					}
					await route.fulfill({ json: { data: ticketsStore['ticket-tech-1'] } })
					return true
				}
				if (url.includes('/tickets/ticket-tech-1/resolve') && method === 'POST') {
					resolveBody = route.request().postDataJSON()
					ticketsStore['ticket-tech-1'] = {
						...ticketsStore['ticket-tech-1'],
						status: 'RESOLVED',
						resolutionSummary: 'Configuración corregida en servidor VPN.',
						version: 3
					}
					await route.fulfill({ json: { data: ticketsStore['ticket-tech-1'] } })
					return true
				}
				return handleCommonTicketMocks(route, url, method, ticketsStore)
			}
		})

		await page.goto('/tickets?ticket=ticket-tech-1')
		await page.getByRole('button', { name: 'Tomar caso' }).click()
		await expect.poll(() => claimBody).toEqual({ version: 1 })
		await expect(page.getByText('En progreso')).toBeVisible()

		await page.getByRole('button', { name: 'Resolver' }).click()
		await page
			.locator('#action-resolution')
			.fill('Configuración corregida en servidor VPN.')
		await page.getByRole('button', { name: 'Confirmar' }).click()
		await expect.poll(() => resolveBody).toMatchObject({
			resolutionSummary: 'Configuración corregida en servidor VPN.',
			version: 2
		})
		await expect(page.getByText('Resuelto', { exact: true })).toBeVisible()

		await page.goto('/tickets?ticket=ticket-tech-2')
		const claimBtn = page.getByRole('button', { name: 'Tomar caso' })
		await expect(claimBtn).toBeDisabled()
		await expect(claimBtn).toHaveAttribute(
			'title',
			'Este tipo de caso debe ser asignado por un coordinador'
		)
	})

	test('Coordinador / Aprobador en Consola TI: aprueba ticket pendiente y maneja conflicto 409', async ({
		page
	}) => {
		let approveBody: unknown = null
		let failWithConflictOnce = true

		const pendingTicket = createMockTicketDetail({
			id: 'ticket-coord-1',
			code: 'TK-2026-00040',
			status: 'PENDING_APPROVAL',
			approvals: [
				{
					id: 'apr-1',
					status: 'PENDING',
					approverStrategy: 'SPECIFIC_UNIT',
					comment: null,
					decidedAt: null
				}
			]
		})
		const ticketsStore: Record<string, ReturnType<typeof createMockTicketDetail>> = {
			'ticket-coord-1': pendingTicket
		}

		await bootstrapMockSession(page, {
			roleId: '2',
			userType: 'STAFF',
			permissions: COORDINATOR_PERMISSIONS,
			onApiRequest: async (route, url, method) => {
				if (url.includes('/tickets/ticket-coord-1/approve') && method === 'POST') {
					if (failWithConflictOnce) {
						failWithConflictOnce = false
						await route.fulfill({
							status: 409,
							json: {
								status: 'error',
								statusCode: 409,
								message: 'El ticket cambió de versión en el servidor.'
							}
						})
						return true
					}
					approveBody = route.request().postDataJSON()
					ticketsStore['ticket-coord-1'] = {
						...ticketsStore['ticket-coord-1'],
						status: 'OPEN',
						version: 2
					}
					await route.fulfill({ json: { data: ticketsStore['ticket-coord-1'] } })
					return true
				}
				return handleCommonTicketMocks(route, url, method, ticketsStore)
			}
		})

		await page.goto('/tickets')
		await expect(page.getByRole('button', { name: 'Dashboard SLA' })).toBeVisible()
		await expect(page.getByRole('button', { name: 'Catálogo y Enrutamiento' })).toBeVisible()

		await page.goto('/tickets?ticket=ticket-coord-1')
		await expect(page.getByRole('button', { name: 'Aprobar' })).toBeVisible()
		await expect(page.getByRole('button', { name: 'Rechazar' })).toBeVisible()

		// Primer intento dispara 409 Conflict (el diálogo permanece abierto)
		await page.getByRole('button', { name: 'Aprobar' }).click()
		await page.getByRole('button', { name: 'Confirmar' }).click()
		await expect(
			page.getByText('El ticket cambió de versión en el servidor.').first()
		).toBeVisible()

		// Segundo intento desde el mismo diálogo aprueba correctamente
		await page.getByRole('button', { name: 'Confirmar' }).click()
		await expect.poll(() => approveBody).toMatchObject({ version: 1 })
		await expect(page.getByText('Abierto', { exact: true })).toBeVisible()
	})
})
