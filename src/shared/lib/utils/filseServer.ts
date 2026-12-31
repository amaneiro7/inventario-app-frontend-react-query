import { type Source } from '@/types/type'

export const fileSaver = async (data: Blob | string, source: Source) => {
	const { saveAs } = await import('file-saver')
	const now = new Date()
	const filename = `Reporte-Inventario-${source}${now
		.toLocaleString()
		.replace(/[/:]/g, '-')}.xlsx`
	return saveAs(data, filename)
}
