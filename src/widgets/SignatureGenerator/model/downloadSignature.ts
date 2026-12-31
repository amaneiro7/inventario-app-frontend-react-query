import { toJpeg, toPng } from 'html-to-image'

export type SignatureExportFormat = 'jpg' | 'png'

interface DownloadSignatureProps {
	ref: React.RefObject<HTMLDivElement | null>
	fileName?: string
	format?: SignatureExportFormat
}

const filterNonCommentNodes = (node: Node): boolean => node.nodeType !== Node.COMMENT_NODE

export const downloadSignature = async ({
	ref,
	fileName = 'firma-corporativa',
	format = 'jpg'
}: DownloadSignatureProps) => {
	try {
		if (ref.current === null) {
			throw new Error('Elemento no encontrado para generar la imagen.')
		}

		const baseStyle = {
			margin: '0',
			borderRadius: '0'
		}

		const dataUrl =
			format === 'png'
				? await toPng(ref.current, {
						backgroundColor: 'transparent',
						filter: filterNonCommentNodes,
						style: {
							...baseStyle,
							backgroundColor: 'transparent'
						},
						cacheBust: true
					})
				: await toJpeg(ref.current, {
						quality: 0.98,
						backgroundColor: '#ffffff',
						filter: filterNonCommentNodes,
						style: baseStyle,
						cacheBust: true
					})

		const extension = format === 'png' ? 'png' : 'jpg'
		const link = document.createElement('a')
		link.download = `${fileName}.${extension}`
		link.href = dataUrl
		document.body.appendChild(link)
		link.click()

		document.body.removeChild(link)
	} catch (error) {
		console.error('Error al descargar la firma:', error)
		alert(
			'Hubo un error al generar la imagen de la firma. Por favor, revisa la consola para más detalles.'
		)
	}
}
