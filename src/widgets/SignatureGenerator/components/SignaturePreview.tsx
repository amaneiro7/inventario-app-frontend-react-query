import { memo, useEffect, useRef, useState } from 'react'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { Badge } from '@/shared/ui/Badge'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { LazyLogoImage } from '@/shared/ui/Images/LazyLogoImage'
import Typography from '@/shared/ui/Typography'
import type { SignaturePlaceHolders, SignatureData } from '../model/useSignatureData'
import { SignatureSocialMedia } from './SignatureSocialMedia'

const DEFAULT_NATURAL_WIDTH = 528
const DEFAULT_NATURAL_HEIGHT = 216

interface SignaturePreviewProps {
	data: SignatureData
	placeHolder: SignaturePlaceHolders
	ref: React.RefObject<HTMLDivElement | null>
}

export const SignaturePreview = memo(({ data, placeHolder, ref }: SignaturePreviewProps) => {
	const viewportRef = useRef<HTMLDivElement>(null)
	const [previewMetrics, setPreviewMetrics] = useState({
		scale: 1,
		naturalWidth: DEFAULT_NATURAL_WIDTH,
		naturalHeight: DEFAULT_NATURAL_HEIGHT
	})

	useEffect(() => {
		if (typeof ResizeObserver === 'undefined') return

		const viewportEl = viewportRef.current
		const contentEl = ref.current
		if (!viewportEl) return

		const updateMetrics = () => {
			const availableWidth = viewportEl.clientWidth
			const nextNaturalWidth = contentEl?.offsetWidth || DEFAULT_NATURAL_WIDTH
			const nextNaturalHeight = contentEl?.offsetHeight || DEFAULT_NATURAL_HEIGHT
			const nextScale =
				nextNaturalWidth > 0 && availableWidth > 0
					? Math.min(1, availableWidth / nextNaturalWidth)
					: 1

			setPreviewMetrics(prev => {
				if (
					Math.abs(prev.scale - nextScale) < 0.005 &&
					prev.naturalWidth === nextNaturalWidth &&
					prev.naturalHeight === nextNaturalHeight
				) {
					return prev
				}
				return {
					scale: nextScale,
					naturalWidth: nextNaturalWidth,
					naturalHeight: nextNaturalHeight
				}
			})
		}

		updateMetrics()

		const observer = new ResizeObserver(updateMetrics)
		observer.observe(viewportEl)
		if (contentEl) {
			observer.observe(contentEl)
		}

		return () => observer.disconnect()
	}, [ref])

	const { scale, naturalWidth, naturalHeight } = previewMetrics
	const scaledWidth = Math.ceil(naturalWidth * scale)
	const scaledHeight = Math.ceil(naturalHeight * scale)
	const isScaledDown = scale < 0.99

	const isBold = data?.isNameBold
	const currentName = data?.name || placeHolder.name
	const currentLastName = data?.lastName || placeHolder.lastName

	return (
		<DetailsBoxWrapper className="min-w-0 gap-3">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<Typography className="dark:text-azul-300" color="azul" variant="h3" as="h2">
					Vista Previa
				</Typography>
				<Badge variant="neutral" size="sm">
					{isScaledDown
						? `Escala ${Math.round(scale * 100)}% · Exportación 100%`
						: 'Escala real 100%'}
				</Badge>
			</div>

			<div className="border-border/60 w-full min-w-0 overflow-hidden rounded-xl border bg-slate-100/80 p-3 sm:p-4 dark:bg-slate-900/60">
				<div ref={viewportRef} className="flex w-full min-w-0 justify-center">
					<div
						className="relative shrink-0"
						style={{
							width: isScaledDown ? `${scaledWidth}px` : undefined,
							height: isScaledDown ? `${scaledHeight}px` : undefined
						}}
					>
						<div
							style={
								isScaledDown
									? {
											transform: `scale(${scale})`,
											transformOrigin: 'top left'
										}
									: undefined
							}
						>
							<div className="inline-block overflow-hidden rounded-xl">
								<div
									ref={ref}
									className="inline-block w-fit bg-white p-2 text-slate-600"
								>
									<div
										id="signature-preview"
										className="border-azul/15 mx-0 flex h-fit min-h-48 w-lg rounded-full border bg-white px-12 py-4 shadow ring-4 ring-white"
									>
										<div className="flex items-center">
											<LazyLogoImage alt="Logo del BNC" className="h-auto w-40" />
										</div>
										<span
											aria-label="rif"
											style={{
												fontSize: '3px',
												writingMode: 'sideways-lr'
											}}
											className="text-azul border-azul ml-1 border-r-4 text-left leading-1"
										>
											J-30984132-7
										</span>
										<div className="ml-2 flex h-full min-h-40 flex-col font-sans text-xs text-slate-600">
											{/* Contenedor para toda la información que ocupará el espacio superior */}
											<div className="flex-1 space-y-0.5">
												<p
													className={`text-sm uppercase ${!data?.name && !data?.lastName ? 'text-gray-400 italic' : ''}`}
												>
													<span className={isBold ? 'font-bold' : ''}>
														{currentName}
													</span>{' '}
													<span className="font-bold">{currentLastName}</span>
												</p>
												<p className={!data?.cargo ? 'text-gray-400 italic' : ''}>
													{data?.cargo || placeHolder.cargo}
												</p>

												{TypeOfSiteOptions.AGENCY === data?.typeOfSite ? (
													<>
														<p
															className={
																!data?.vicepresidenciaEjecutiva
																	? 'text-gray-400 italic'
																	: ''
															}
														>
															{data?.vicepresidenciaEjecutiva ||
																placeHolder.vicepresidenciaEjecutiva}
														</p>
														<p
															className={
																!data?.siteName
																	? 'text-gray-400 italic'
																	: ''
															}
														>
															{data?.siteName || placeHolder.siteName}
														</p>
													</>
												) : (
													<>
														<p
															className={
																!data?.vicepresidencia
																	? 'text-gray-400 italic'
																	: ''
															}
														>
															{data?.vicepresidencia ||
																placeHolder.vicepresidencia}
														</p>
														<p
															className={
																!data?.vicepresidenciaEjecutiva
																	? 'text-gray-400 italic'
																	: ''
															}
														>
															{data?.vicepresidenciaEjecutiva ||
																placeHolder.vicepresidenciaEjecutiva}
														</p>
													</>
												)}
												{data.hasPhoneNumber && (
													<p
														className={
															!data?.numbers
																? 'text-gray-400 italic'
																: ''
														}
													>
														{data?.numbers || placeHolder.numbers}
													</p>
												)}
												{data.hasEmail && (
													<p
														className={`underline underline-offset-1 ${!data?.email ? 'text-gray-400 italic' : ''}`}
													>
														{data?.email || placeHolder.email}
													</p>
												)}
												<p
													className={
														!data?.address ? 'text-gray-400 italic' : ''
													}
												>
													{data?.address || placeHolder.address}
												</p>
											</div>

											{/* El componente de redes sociales es el segundo hijo, se irá al final */}
											<SignatureSocialMedia />
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</DetailsBoxWrapper>
	)
})

SignaturePreview.displayName = 'SignaturePreview'
