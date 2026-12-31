// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { toJpeg, toPng } from 'html-to-image'
import { downloadSignature } from './downloadSignature'

vi.mock('html-to-image', () => ({
	toJpeg: vi.fn().mockResolvedValue('data:image/jpeg;base64,abc'),
	toPng: vi.fn().mockResolvedValue('data:image/png;base64,xyz')
}))

describe('downloadSignature', () => {
	it('exporta la firma con fondo blanco sólido y sin esquinas redondeadas en el lienzo JPEG', async () => {
		const element = document.createElement('div')
		const ref = { current: element }
		const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
		const appendSpy = vi.spyOn(document.body, 'appendChild')

		await downloadSignature({ ref, fileName: 'firma-test' })

		expect(toJpeg).toHaveBeenCalledWith(
			element,
			expect.objectContaining({
				backgroundColor: '#ffffff',
				quality: 0.98,
				style: {
					margin: '0',
					borderRadius: '0'
				}
			})
		)

		const appendedAnchor = appendSpy.mock.calls.at(-1)?.[0] as HTMLAnchorElement
		expect(appendedAnchor.download).toBe('firma-test.jpg')
		expect(clickSpy).toHaveBeenCalledTimes(1)

		clickSpy.mockRestore()
		appendSpy.mockRestore()
	})

	it('exporta la firma como PNG con fondo transparente cuando format es png', async () => {
		const element = document.createElement('div')
		const ref = { current: element }
		const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
		const appendSpy = vi.spyOn(document.body, 'appendChild')

		await downloadSignature({ ref, fileName: 'firma-test', format: 'png' })

		expect(toPng).toHaveBeenCalledWith(
			element,
			expect.objectContaining({
				backgroundColor: 'transparent',
				style: {
					margin: '0',
					borderRadius: '0',
					backgroundColor: 'transparent'
				}
			})
		)

		const appendedAnchor = appendSpy.mock.calls.at(-1)?.[0] as HTMLAnchorElement
		expect(appendedAnchor.download).toBe('firma-test.png')
		expect(clickSpy).toHaveBeenCalledTimes(1)

		clickSpy.mockRestore()
		appendSpy.mockRestore()
	})
})
