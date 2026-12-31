import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { SIGNATURE_PLACEHOLDERS } from '../model/useSignatureData'
import { SignaturePreview } from './SignaturePreview'

describe('SignaturePreview', () => {
	it('renderiza datos reales sin clase italic en sede administrativa y muestra badge de escala', () => {
		const previewRef = createRef<HTMLDivElement>()

		render(
			<SignaturePreview
				ref={previewRef}
				placeHolder={SIGNATURE_PLACEHOLDERS}
				data={{
					userName: 'amaneiro',
					name: 'Andres',
					lastName: 'Maneiro',
					isNameBold: true,
					cargo: 'Especialista',
					vicepresidenciaEjecutiva: 'VP Ejecutiva TI',
					vicepresidencia: 'VP Infraestructura',
					numbers: '0414-0000000',
					hasPhoneNumber: true,
					email: 'amaneiro@bnc.com.ve',
					hasEmail: true,
					address: 'Torre BNC',
					siteName: '',
					typeOfSite: TypeOfSiteOptions.ADMINISTRATIVE
				}}
			/>
		)

		expect(screen.getByText('Escala real 100%')).toBeInTheDocument()
		expect(screen.getByText('Especialista')).not.toHaveClass('italic')
		expect(screen.getByText('VP Infraestructura')).not.toHaveClass('italic')
		expect(screen.getByText('VP Ejecutiva TI')).not.toHaveClass('italic')
		expect(previewRef.current).not.toBeNull()
		expect(previewRef.current).not.toHaveClass('rounded-xl')
		expect(previewRef.current).toHaveClass('bg-white')
		const pill = previewRef.current?.querySelector('#signature-preview')
		expect(pill).toHaveClass('bg-white', 'ring-4', 'ring-white')
	})
})
