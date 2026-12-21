import { memo } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Icon } from '@/shared/ui/icon/Icon'
import Button from '@/shared/ui/Button'

interface FormErrorBannerProps {
	message?: string | null
	actionLabel?: string
	onAction?: () => void
}

export const FormErrorBanner = memo(({ message, actionLabel, onAction }: FormErrorBannerProps) => {
	if (!message) return null
	return (
		<Alert variant="destructive">
			<Icon name="alertCircle" className="h-4 w-4" aria-hidden="true" />
			<AlertTitle>Error</AlertTitle>
			<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
				<span>{message}</span>
				{actionLabel && onAction ? (
					<Button
						type="button"
						color="blancoRed"
						size="content"
						buttonSize="small"
						text={actionLabel}
						onClick={onAction}
					/>
				) : null}
			</AlertDescription>
		</Alert>
	)
})

FormErrorBanner.displayName = 'FormErrorBanner'
