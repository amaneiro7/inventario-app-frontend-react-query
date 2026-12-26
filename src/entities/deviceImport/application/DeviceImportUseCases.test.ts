import { describe, expect, it, vi } from 'vitest'
import {
	formatImportDiffField,
	formatImportDiffValue
} from '../domain/deviceImport.types'
import {
	IMPORT_EXCEL_MAX_SIZE_BYTES,
	validateImportExcelFile
} from '../domain/value-object/ImportExcelFile'
import type { DeviceImportRepository } from '../domain/repository/DeviceImportRepository'
import {
	DeviceImportApplier,
	DeviceImportPreviewer,
	ImportAliasDeleter,
	ImportAliasSaver
} from './DeviceImportUseCases'

function createMockRepository(): DeviceImportRepository {
	return {
		preview: vi.fn(),
		apply: vi.fn(),
		listAliases: vi.fn(),
		saveAliases: vi.fn(),
		deleteAlias: vi.fn()
	}
}

describe('ImportExcelFile', () => {
	it('rejects null, non-xlsx, empty and oversized files', () => {
		expect(validateImportExcelFile(null)).toMatch(/seleccionar/i)

		const csvFile = new File(['a,b'], 'equipos.csv', { type: 'text/csv' })
		expect(validateImportExcelFile(csvFile)).toMatch(/\.xlsx/i)

		const emptyFile = new File([], 'equipos.xlsx')
		expect(validateImportExcelFile(emptyFile)).toMatch(/vacío/i)

		const oversized = new File([new Uint8Array(IMPORT_EXCEL_MAX_SIZE_BYTES + 1)], 'big.xlsx')
		expect(validateImportExcelFile(oversized)).toMatch(/15 MB/i)
	})

	it('accepts valid xlsx files within size limit', () => {
		const validFile = new File(['content'], 'equipos.XLSX')
		expect(validateImportExcelFile(validFile)).toBeNull()
	})
})

describe('DeviceImportUseCases', () => {
	it('validates file before calling preview or apply', async () => {
		const repo = createMockRepository()
		const previewer = new DeviceImportPreviewer(repo)
		const applier = new DeviceImportApplier(repo)
		const invalid = new File(['x'], 'bad.txt')

		await expect(previewer.execute({ file: invalid })).rejects.toThrow(/\.xlsx/i)
		await expect(applier.execute({ file: invalid })).rejects.toThrow(/\.xlsx/i)
		expect(repo.preview).not.toHaveBeenCalled()
		expect(repo.apply).not.toHaveBeenCalled()
	})

	it('trims sourceValue and rejects empty aliases in ImportAliasSaver', async () => {
		const repo = createMockRepository()
		vi.mocked(repo.saveAliases).mockResolvedValue({ message: 'ok', data: [] })
		const saver = new ImportAliasSaver(repo)

		await expect(saver.execute([])).rejects.toThrow(/al menos un alias/i)
		await expect(
			saver.execute([{ entityType: 'LOCATION', sourceValue: 'Torre', targetId: '  ' }])
		).rejects.toThrow(/destino/i)

		await saver.execute([
			{ entityType: 'LOCATION', sourceValue: '  Torre BNC  ', targetId: ' loc-1 ' }
		])
		expect(repo.saveAliases).toHaveBeenCalledWith([
			{ entityType: 'LOCATION', sourceValue: 'Torre BNC', targetId: 'loc-1' }
		])
	})

	it('validates id in ImportAliasDeleter', async () => {
		const repo = createMockRepository()
		vi.mocked(repo.deleteAlias).mockResolvedValue({ message: 'deleted' })
		const deleter = new ImportAliasDeleter(repo)

		await expect(deleter.execute('  ')).rejects.toThrow(/identificador/i)
		await deleter.execute(' alias-1 ')
		expect(repo.deleteAlias).toHaveBeenCalledWith('alias-1')
	})
})

describe('import diff formatting', () => {
	it('maps known technical fields to Spanish labels and falls back for unknown fields', () => {
		expect(formatImportDiffField('hardDriveTypeId')).toBe('Tipo de disco')
		expect(formatImportDiffField('memoryRam')).toBe('Memoria RAM')
		expect(formatImportDiffField('customField')).toBe('customField')
	})

	it('formats memoryRam arrays with total GB, prioritizes labels and handles empty values', () => {
		expect(formatImportDiffValue('memoryRam', [4, 4, 0, 0])).toBe('8 GB [4, 4, 0, 0]')
		expect(formatImportDiffValue('hardDriveTypeId', '3', 'SDD M.2')).toBe('SDD M.2')
		expect(formatImportDiffValue('employeeId', null)).toBe('vacío')
	})
})
