import { useState } from 'react'
import { downloadSignature, type SignatureExportFormat } from './downloadSignature'

export const useDownloadSignature = () => {
	const [generatingFormat, setGeneratingFormat] = useState<SignatureExportFormat | null>(null)

	const handleDownload = async ({
		ref,
		userName,
		format = 'jpg'
	}: {
		userName: string
		ref: React.RefObject<HTMLDivElement | null>
		format?: SignatureExportFormat
	}) => {
		setGeneratingFormat(format)
		try {
			await downloadSignature({
				ref,
				fileName: `firma-${userName.toLocaleLowerCase()}`,
				format
			})
		} finally {
			setGeneratingFormat(null)
		}
	}

	return {
		isGenerating: generatingFormat !== null,
		generatingFormat,
		handleDownload
	}
}
