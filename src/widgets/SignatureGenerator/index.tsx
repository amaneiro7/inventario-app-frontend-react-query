import { useRef } from 'react'
import { DownloadButtonUI } from './components/DownloadButtonUI'
import { SignaturePreview } from './components/SignaturePreview'
import { SignatureForm } from './components/SignatureForm'
import { useSignatureData, type UseSignatureDataInput } from './model/useSignatureData'

export const SignatureGenerator = (input: UseSignatureDataInput) => {
	const ref = useRef<HTMLDivElement>(null)
	const { data, handleChange, isFormValid, showErrors, placeHolder, errors } =
		useSignatureData(input)
	return (
		<div className="@container w-full min-w-0">
			<div className="grid grid-cols-1 items-start gap-5 @[1060px]:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
				<div className="min-w-0">
					<SignatureForm
						isFormValid={isFormValid}
						showErrors={showErrors}
						data={data}
						placeHolder={placeHolder}
						errors={errors}
						onChange={handleChange}
					/>
				</div>
				<div className="flex min-w-0 flex-col gap-5 @[1060px]:sticky @[1060px]:top-4">
					<SignaturePreview ref={ref} data={data} placeHolder={placeHolder} />

					{/* Botón de descarga */}
					<DownloadButtonUI
						isFormValid={isFormValid}
						userName={data?.userName}
						ref={ref}
					/>
				</div>
			</div>
		</div>
	)
}
