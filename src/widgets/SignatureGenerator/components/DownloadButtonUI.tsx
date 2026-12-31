import { memo } from 'react'
import { Download, FileImage } from 'lucide-react'
import { useDownloadSignature } from '../model/useDownloadSignature'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import Typography from '@/shared/ui/Typography'
import Button from '@/shared/ui/Button'

export const DownloadButtonUI = memo(
	({
		userName = '',
		isFormValid,
		ref
	}: {
		userName?: string
		isFormValid: boolean
		ref: React.RefObject<HTMLDivElement | null>
	}) => {
		const { handleDownload, isGenerating, generatingFormat } = useDownloadSignature()

		const isGeneratingJpg = generatingFormat === 'jpg'
		const isGeneratingPng = generatingFormat === 'png'

		return (
			<DetailsBoxWrapper>
				<Typography color="azul" variant="h3" className="dark:text-azul-300">
					Descargar Firma
				</Typography>

				<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
					<Button
						buttonSize="large"
						color="blue"
						size="full"
						disabled={!isFormValid || isGenerating}
						text={isGeneratingJpg ? 'Generando JPG...' : 'Descargar como JPG'}
						icon={
							isGeneratingJpg ? (
								<CircleSpinningIcon aria-hidden="true" width={20} />
							) : (
								<Download aria-hidden="true" className="mr-2 h-5 w-5" />
							)
						}
						onClick={() => handleDownload({ ref, userName, format: 'jpg' })}
					/>

					<Button
						buttonSize="large"
						color="outline"
						size="full"
						disabled={!isFormValid || isGenerating}
						text={
							isGeneratingPng
								? 'Generando PNG...'
								: 'PNG transparente'
						}
						icon={
							isGeneratingPng ? (
								<CircleSpinningIcon aria-hidden="true" width={20} />
							) : (
								<Download aria-hidden="true" className="mr-2 h-5 w-5" />
							)
						}
						onClick={() => handleDownload({ ref, userName, format: 'png' })}
					/>
				</div>

				<div className="mt-4 rounded-lg border border-blue-200/70 bg-blue-50 p-3 dark:border-blue-900/60 dark:bg-blue-950/40">
					<div className="flex items-start">
						<FileImage
							aria-hidden="true"
							className="mt-0.5 mr-2 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400"
						/>
						<div>
							<Typography
								variant="p"
								weight="medium"
								color="azul"
								className="dark:text-azul-300 mb-1"
							>
								Características de la descarga:
							</Typography>
							<ul className="space-y-1 text-xs text-blue-800 dark:text-blue-200">
								<li>
									• <strong>JPG:</strong> Fondo blanco sólido de alta calidad
								</li>
								<li>
									• <strong>PNG transparente:</strong> Esquinas exteriores
									transparentes con píldora y borde blanco (ideal para modo
									oscuro)
								</li>
								<li>• Resolución: 3x para impresión</li>
								<li>• Tamaño: 600x280 píxeles (optimizado para email)</li>
							</ul>
						</div>
					</div>
				</div>
			</DetailsBoxWrapper>
		)
	}
)

DownloadButtonUI.displayName = 'DownloadButtonUI'
