import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetching } from '@/shared/api/api'
import { DeviceImportHttpRepository } from './DeviceImportHttpRepository'

vi.mock('@/shared/api/api', () => ({
	fetching: vi.fn()
}))

const mockedFetching = vi.mocked(fetching)

describe('DeviceImportHttpRepository', () => {
	const repo = new DeviceImportHttpRepository()

	beforeEach(() => {
		vi.clearAllMocks()
	})

	it('builds multipart FormData with extended timeout for preview', async () => {
		mockedFetching.mockResolvedValue({ sheetName: 'Data' })
		const file = new File(['xlsx'], 'inventario.xlsx')

		await repo.preview({
			file,
			inlineAliases: [{ entityType: 'LOCATION', sourceValue: 'Torre', targetId: 'loc-1' }],
			defaultHardDriveTypeId: 'hdd-1'
		})

		expect(mockedFetching).toHaveBeenCalledTimes(1)
		const config = mockedFetching.mock.calls[0][0]
		expect(config.method).toBe('POST')
		expect(config.url).toBe('imports/devices/preview')
		expect(config.timeout).toBeGreaterThanOrEqual(120_000)
		expect(config.data).toBeInstanceOf(FormData)
		const formData = config.data as FormData
		expect(formData.get('file')).toBe(file)
		expect(formData.get('defaultHardDriveTypeId')).toBe('hdd-1')
		expect(formData.get('inlineAliases')).toBe(
			JSON.stringify([{ entityType: 'LOCATION', sourceValue: 'Torre', targetId: 'loc-1' }])
		)
	})

	it('serializes persistInlineAliases and rowNumbers for apply', async () => {
		mockedFetching.mockResolvedValue({ sheetName: 'Data' })
		const file = new File(['xlsx'], 'inventario.xlsx')

		await repo.apply({
			file,
			inlineAliases: [{ entityType: 'BRAND', sourceValue: 'HP Inc', targetId: 'b-1' }],
			persistInlineAliases: false,
			rowNumbers: [2, 5, 8],
			defaultHardDriveTypeId: 'ssd-2'
		})

		const config = mockedFetching.mock.calls[0][0]
		expect(config.url).toBe('imports/devices/apply')
		expect(config.timeout).toBeGreaterThanOrEqual(120_000)
		const formData = config.data as FormData
		expect(formData.get('persistInlineAliases')).toBe('false')
		expect(formData.get('rowNumbers')).toBe('[2,5,8]')
		expect(formData.get('defaultHardDriveTypeId')).toBe('ssd-2')
	})

	it('handles listAliases with optional entityType filter and save/delete endpoints', async () => {
		mockedFetching.mockResolvedValueOnce({
			data: [{ id: '1', entityType: 'LOCATION', sourceValue: 'Sede', targetId: 'loc-1' }]
		})
		const aliases = await repo.listAliases('LOCATION')
		expect(aliases).toHaveLength(1)
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'GET',
			url: 'imports/aliases?entityType=LOCATION'
		})

		mockedFetching.mockResolvedValueOnce({ message: 'Guardados', data: [] })
		await repo.saveAliases([{ entityType: 'BRAND', sourceValue: 'DELL', targetId: 'b-2' }])
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'POST',
			url: 'imports/aliases',
			data: { aliases: [{ entityType: 'BRAND', sourceValue: 'DELL', targetId: 'b-2' }] }
		})

		mockedFetching.mockResolvedValueOnce({ message: 'Eliminado' })
		await repo.deleteAlias('alias/1')
		expect(mockedFetching).toHaveBeenLastCalledWith({
			method: 'DELETE',
			url: 'imports/aliases/alias%2F1'
		})
	})
})
