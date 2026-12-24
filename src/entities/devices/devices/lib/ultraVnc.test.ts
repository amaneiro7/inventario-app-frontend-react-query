import { beforeEach, describe, expect, it, vi } from 'vitest'
import { saveAs } from 'file-saver'
import {
	buildUltraVncFileContent,
	downloadUltraVncFile,
	resolveUltraVncTarget
} from './ultraVnc'

vi.mock('file-saver', () => ({
	saveAs: vi.fn()
}))

describe('ultraVnc helpers', () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	it('prioriza ipAddress sobre computerName y sanitiza el nombre del archivo', () => {
		const target = resolveUltraVncTarget({
			ipAddress: ' 10.20.30.40 ',
			computerName: 'PC/CAJA 01',
			serial: 'SN-123'
		})

		expect(target).toEqual({
			host: '10.20.30.40',
			port: 5900,
			source: 'ip',
			filename: 'PC-CAJA-01.vnc'
		})
	})

	it('usa computerName cuando no hay ipAddress válida y descarta valores peligrosos', () => {
		expect(
			resolveUltraVncTarget({
				ipAddress: '10.0.0.1\r\npassword=123',
				computerName: 'WKST-ADM-02'
			})
		).toEqual({
			host: 'WKST-ADM-02',
			port: 5900,
			source: 'hostname',
			filename: 'WKST-ADM-02.vnc'
		})

		expect(
			resolveUltraVncTarget({
				ipAddress: '',
				computerName: null
			})
		).toBeNull()
	})

	it('genera contenido INI válido para UltraVNC y dispara la descarga con file-saver', async () => {
		const content = buildUltraVncFileContent({ host: '10.20.30.40', port: 5900 })
		expect(content).toBe('[connection]\r\nhost=10.20.30.40\r\nport=5900\r\n')

		const result = downloadUltraVncFile({
			ipAddress: '10.20.30.40',
			computerName: 'PC-SOPORTE-01'
		})

		expect(result?.filename).toBe('PC-SOPORTE-01.vnc')
		expect(saveAs).toHaveBeenCalledTimes(1)
		const [blobArg, filenameArg] = vi.mocked(saveAs).mock.calls[0]
		expect(filenameArg).toBe('PC-SOPORTE-01.vnc')
		expect(blobArg).toBeInstanceOf(Blob)
		expect(await (blobArg as Blob).text()).toBe(content)
	})
})
