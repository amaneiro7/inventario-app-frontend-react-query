import { useId } from 'react'
import { cn } from '@/shared/lib/utils'

export const compactFieldControlClass =
	'border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-azul focus:ring-azul/20 dark:focus:border-azul-400 dark:focus:ring-azul-400/20 w-full rounded-md border px-2.5 py-1.5 text-xs transition-colors focus:ring-2 focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-50'

interface CompactInputProps
	extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
	label: string
	value: string
	onChange: (value: string) => void
}

export function CompactInput({
	label,
	value,
	onChange,
	id,
	className,
	type = 'text',
	...props
}: CompactInputProps) {
	const generatedId = useId()
	const inputId = id ?? generatedId

	return (
		<div className="flex flex-col gap-1 text-xs">
			<label htmlFor={inputId} className="text-foreground font-medium">
				{label}
			</label>
			<input
				id={inputId}
				type={type}
				value={value}
				onChange={event => onChange(event.target.value)}
				className={cn(compactFieldControlClass, className)}
				{...props}
			/>
		</div>
	)
}

interface CompactTextareaProps
	extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
	label: string
	value: string
	onChange: (value: string) => void
	labelClassName?: string
}

export function CompactTextarea({
	label,
	value,
	onChange,
	id,
	className,
	labelClassName,
	rows = 3,
	...props
}: CompactTextareaProps) {
	const generatedId = useId()
	const textareaId = id ?? generatedId

	return (
		<div className="flex flex-col gap-1 text-xs">
			<label
				htmlFor={textareaId}
				className={cn('text-foreground font-medium', labelClassName)}
			>
				{label}
			</label>
			<textarea
				id={textareaId}
				rows={rows}
				value={value}
				onChange={event => onChange(event.target.value)}
				className={cn(compactFieldControlClass, 'py-2', className)}
				{...props}
			/>
		</div>
	)
}
