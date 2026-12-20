import { memo } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Icon } from '@/shared/ui/icon/Icon'

export const FormPermissionBanner = memo(({ readOnlyMessage }: { readOnlyMessage?: string }) => {
	return (
		<Alert variant="warning">
			<Icon name="alertCircle" className="h-4 w-4" aria-hidden="true" />
			<AlertTitle>Solo Lectura</AlertTitle>
			<AlertDescription>
				{readOnlyMessage ||
					'Tienes acceso para ver la información de este recurso, pero no puedes realizar cambios. Los campos están deshabilitados. Si necesitas hacer cambios, contacta a un administrador.'}
			</AlertDescription>
		</Alert>
	)
})

FormPermissionBanner.displayName = 'FormPermissionBanner'
