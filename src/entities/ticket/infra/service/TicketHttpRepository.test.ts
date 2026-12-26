import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetching } from '@/shared/api/api'
import { TicketCatalogHttpRepository } from './TicketCatalogHttpRepository'
import { TicketHttpRepository } from './TicketHttpRepository'

vi.mock('@/shared/api/api', () => ({
	fetching: vi.fn()
}))

vi.mock('@/shared/api/axios.config', () => ({
	api: {
		get: vi.fn()
	}
}))

vi.mock('file-saver', () => ({
	saveAs: vi.fn()
}))

const mockedFetching = vi.mocked(fetching)

describe('TicketHttpRepository & TicketCatalogHttpRepository', () => {
	const ticketRepo = new TicketHttpRepository()
	const catalogRepo = new TicketCatalogHttpRepository()

	beforeEach(() => {
		vi.clearAllMocks()
	})

	it('builds query string for list and dashboard omitting empty values', async () => {
		mockedFetching.mockResolvedValueOnce({ data: [], info: { total: 0, page: 1, totalPage: 1 } })
		await ticketRepo.list({
			view: 'queue',
			status: '',
			search: '  VPN ',
			page: 2,
			pageSize: 20
		})
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'GET',
			url: 'tickets?view=queue&search=VPN&page=2&pageSize=20'
		})

		mockedFetching.mockResolvedValueOnce({ data: { totals: { total: 3 } } })
		const dashboard = await ticketRepo.getDashboard({ from: '2026-12-01', areaId: '' })
		expect(dashboard).toEqual({ totals: { total: 3 } })
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'GET',
			url: 'tickets/dashboard?from=2026-12-01'
		})
	})

	it('normalizes ticket detail arrays and uploads attachments via FormData', async () => {
		mockedFetching.mockResolvedValueOnce({
			data: { id: 't-1', code: 'TK-2026-00001' }
		})
		const detail = await ticketRepo.getById('t-1')
		expect(detail.approvals).toEqual([])
		expect(detail.comments).toEqual([])
		expect(detail.attachments).toEqual([])
		expect(detail.checklist).toEqual([])
		expect(detail.activities).toEqual([])

		mockedFetching.mockResolvedValueOnce({ message: 'uploaded', data: { id: 'att-1' } })
		const file = new File(['%PDF'], 'soporte.pdf', { type: 'application/pdf' })
		await ticketRepo.uploadAttachment('t-1', file, 'c-9')
		const uploadCall = mockedFetching.mock.calls[1][0]
		expect(uploadCall.url).toBe('tickets/t-1/attachments')
		expect(uploadCall.data).toBeInstanceOf(FormData)
		expect((uploadCall.data as FormData).get('file')).toBe(file)
		expect((uploadCall.data as FormData).get('commentId')).toBe('c-9')
	})

	it('normalizes portal catalog and calls routing preview endpoint', async () => {
		mockedFetching.mockResolvedValueOnce({
			data: [{ id: 'a-1', code: 'TI', name: 'Tecnología' }]
		})
		const portal = await catalogRepo.getPortalCatalog()
		expect(portal.areas).toHaveLength(1)
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'GET',
			url: 'ticket-catalog/portal'
		})

		mockedFetching.mockResolvedValueOnce({
			data: { matched: true, targetUnidadId: 'u-1', targetUnidadName: 'Soporte Región Capital' }
		})
		const preview = await catalogRepo.previewRouting({ templateId: 'tpl-1', locationId: 'loc-1' })
		expect(preview.targetUnidadId).toBe('u-1')
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'POST',
			url: 'ticket-catalog/routing-rules/preview',
			data: { templateId: 'tpl-1', locationId: 'loc-1' }
		})
	})

	it('calls secure ticket context endpoints (my-assets and lookups)', async () => {
		mockedFetching.mockResolvedValueOnce({
			data: { employee: { id: 'e-1' }, myDevices: [{ id: 'd-1' }], locationDevices: [] }
		})
		const assets = await ticketRepo.getMyAssetsContext()
		expect(assets.myDevices).toHaveLength(1)
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'GET',
			url: 'tickets/context/my-assets'
		})

		mockedFetching.mockResolvedValueOnce({ data: [{ id: 'd-2' }] })
		await ticketRepo.lookupDevices({ search: ' SN123 ', locationId: 'loc-1' })
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'GET',
			url: 'tickets/context/lookup-devices?search=SN123&locationId=loc-1'
		})

		mockedFetching.mockResolvedValueOnce({ data: [{ id: 'e-2' }] })
		await ticketRepo.lookupEmployees('  juan ')
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'GET',
			url: 'tickets/context/lookup-employees?search=juan'
		})

		mockedFetching.mockResolvedValueOnce({ data: [{ id: 'loc-2', name: 'Torre' }] })
		await ticketRepo.lookupLocations('torre')
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'GET',
			url: 'tickets/context/lookup-locations?search=torre'
		})
	})
})
