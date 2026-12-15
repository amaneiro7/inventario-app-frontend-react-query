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
		<div className="grid gap-4 md:grid-cols-2">
			<SignatureForm
				isFormValid={isFormValid}
				showErrors={showErrors}
				data={data}
				placeHolder={placeHolder}
				errors={errors}
				onChange={handleChange}
			/>
			<div className="grid grid-rows-2 space-y-6">
				<SignaturePreview ref={ref} data={data} placeHolder={placeHolder} />

				{/* Botón de descarga */}
				<DownloadButtonUI isFormValid={isFormValid} userName={data?.userName} ref={ref} />
			</div>
		</div>
	)
}
