import { memo } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Icon } from '@/shared/ui/icon/Icon'

export const FormErrorBanner = memo(({ message }: { message?: string | null }) => {
	if (!message) return null
	return (
		<Alert variant="destructive">
			<Icon name="alertCircle" className="h-4 w-4" aria-hidden="true" />
			<AlertTitle>Error</AlertTitle>
			<AlertDescription>{message}</AlertDescription>
		</Alert>
	)
})

FormErrorBanner.displayName = 'FormErrorBanner'
