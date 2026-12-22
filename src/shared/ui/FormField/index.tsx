import React, { useId } from 'react'
import { cn } from '@/shared/lib/utils'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'

export interface FormFieldControlProps {
	id: string
	'aria-invalid': boolean
	'aria-describedby'?: string
	required?: boolean
}

export interface FormFieldProps {
	label: string
	htmlFor?: string
	required?: boolean
	helpText?: string
	description?: string
	error?: string
	className?: string
	children: React.ReactNode | ((controlProps: FormFieldControlProps) => React.ReactNode)
}

export function FormField({
	label,
	htmlFor,
	required = false,
	helpText,
	description,
	error,
	className,
	children
}: FormFieldProps) {
	const generatedId = useId()
	const controlId = htmlFor ?? generatedId
	const descriptionId = `${controlId}-description`
	const errorId = `${controlId}-error`

	const describedByIds = [description ? descriptionId : null, error ? errorId : null].filter(
		Boolean
	)

	const controlProps: FormFieldControlProps = {
		id: controlId,
		'aria-invalid': Boolean(error),
		'aria-describedby': describedByIds.length > 0 ? describedByIds.join(' ') : undefined,
		required
	}

	return (
		<div className={cn('flex flex-col gap-1.5', className)}>
			<div className="flex items-center gap-1.5">
				<label
					htmlFor={controlId}
					className={cn(
						'text-sm leading-none font-medium',
						error ? 'text-status-danger' : 'text-foreground'
					)}
				>
					{label}
					{required && (
						<>
							<span aria-hidden="true" className="text-status-danger ml-1">
								*
							</span>
							<span className="sr-only"> (obligatorio)</span>
						</>
					)}
				</label>
				{helpText && <HelpTooltip text={helpText} label={`Ayuda sobre ${label}`} />}
			</div>

			{typeof children === 'function' ? children(controlProps) : children}

			{description && (
				<p id={descriptionId} className="text-muted-foreground text-xs leading-relaxed">
					{description}
				</p>
			)}

			{error && (
				<p id={errorId} role="alert" className="text-status-danger text-xs font-medium">
					{error}
				</p>
			)}
		</div>
	)
}
