import { useId } from 'react'
import { cn } from '@/shared/lib/utils'
import { Icon } from '@/shared/ui/icon/Icon'
import { InputBase } from './InputBase'

interface FloatingSelectProps
	extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
	label: string
	children: React.ReactNode
}

/**
 * Select nativo estilizado con el diseño de label flotante de InputBase.
 */
export function FloatingSelect({
	id,
	name,
	label,
	value,
	className,
	disabled,
	required,
	children,
	...props
}: FloatingSelectProps) {
	const generatedId = useId()
	const selectId = id ?? generatedId

	return (
		<InputBase
			id={selectId}
			name={name ?? selectId}
			label={label}
			value={value ?? ''}
			transform
			disabled={disabled}
			required={required}
		>
			<select
				id={selectId}
				name={name ?? selectId}
				value={value}
				disabled={disabled}
				required={required}
				className={cn(
					'h-full w-full cursor-pointer appearance-none rounded-[inherit] bg-transparent py-1.5 pr-8 pl-3 text-xs text-inherit focus:outline-none disabled:cursor-not-allowed',
					className
				)}
				{...props}
			>
				{children}
			</select>
			<Icon
				name="chevronDown"
				aria-hidden="true"
				className="text-muted-foreground pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2"
			/>
		</InputBase>
	)
}
