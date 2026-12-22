import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/lib/utils'

const alertVariants = cva(
	'relative w-full rounded-lg border p-4 [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground',
	{
		variants: {
			variant: {
				default: 'bg-background text-foreground',
				destructive:
					'border-status-danger/40 bg-status-danger-soft text-status-danger [&>svg]:text-status-danger',
				success:
					'border-status-success/40 bg-status-success-soft text-status-success [&>svg]:text-status-success',
				warning:
					'border-status-warning/40 bg-status-warning-soft text-amber-950 dark:text-amber-100 [&>svg]:text-status-warning',
				info: 'border-status-info/40 bg-status-info-soft text-status-info [&>svg]:text-status-info'
			}
		},
		defaultVariants: {
			variant: 'default'
		}
	}
)

const Alert = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
	<div ref={ref} role="alert" className={cn(alertVariants({ variant }), className)} {...props} />
))
Alert.displayName = 'Alert'

type AlertTitleTag = 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'div'

interface AlertTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
	as?: AlertTitleTag
}

const AlertTitle = React.forwardRef<HTMLHeadingElement, AlertTitleProps>(
	({ className, children, as: Component = 'h5', ...props }, ref) => (
		<Component
			ref={ref}
			className={cn('mb-1 leading-none font-medium tracking-tight', className)}
			{...props}
		>
			{children || <span className="sr-only">Notificación</span>}
		</Component>
	)
)
AlertTitle.displayName = 'AlertTitle'

const AlertDescription = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
	<div ref={ref} className={cn('text-sm [&_p]:leading-relaxed', className)} {...props} />
))
AlertDescription.displayName = 'AlertDescription'

export { Alert, AlertTitle, AlertDescription, alertVariants }
