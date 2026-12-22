import { twMerge } from 'tailwind-merge'
import cn from 'classnames'

interface Props<T extends string | number | readonly string[]>
	extends React.DetailedHTMLProps<React.LabelHTMLAttributes<HTMLLabelElement>, HTMLLabelElement> {
	required?: boolean
	disabled?: boolean
	error?: boolean
	valid?: boolean
	label: string
	type?: React.HTMLInputTypeAttribute
	value: T
	leftIcon?: boolean
	transform?: boolean
}

export function Label<T extends string | number | readonly string[]>({
	label,
	value,
	error,
	required,
	valid,
	leftIcon,
	className,
	disabled,
	transform,
	id,
	...props
}: Props<T>) {
	const baseClasses = cn({
		['group-focus-within:text-focus']: !disabled,
		['transform']: (value && !disabled) || transform,
		['text-error!']: error,
		['text-success!']: valid,
		['with-left-icon']: leftIcon
	})
	const labelClasses = className ? twMerge(baseClasses, className) : baseClasses
	return (
		<label className={labelClasses} htmlFor={id} {...props}>
			{`${label} ${required ? '*' : ''}`}
		</label>
	)
}
