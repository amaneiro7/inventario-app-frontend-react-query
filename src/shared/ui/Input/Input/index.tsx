import React, { memo } from 'react'
import { InputBase } from '../InputBase'

interface InputProps<T extends string | number | readonly string[]>
	extends React.DetailedHTMLProps<React.InputHTMLAttributes<HTMLInputElement>, HTMLInputElement> {
	id: string
	label: string
	value: T
	error?: boolean
	isLoading?: boolean
	name: string
	valid?: boolean
	transform?: boolean
	errorMessage?: string
	leftIcon?: React.ReactNode
	rightIcon?: React.ReactNode
	rightIconAriaLabel?: string
	selectInput?: React.ReactNode
	rightAdorment?: React.ReactNode
	onRightIconClick?: () => void
}
export const Input = memo(
	<T extends string | number | readonly string[]>({
		id,
		value,
		error,
		valid,
		errorMessage,
		required = false,
		isLoading = false,
		readOnly = false,
		disabled = false,
		transform = false,
		label,
		leftIcon,
		rightIcon,
		rightIconAriaLabel,
		rightAdorment,
		type,
		name,
		selectInput,
		onRightIconClick,
		...props
	}: InputProps<T>) => {
		return (
			<InputBase
				id={id}
				label={label}
				type={type}
				value={value}
				name={name}
				error={error}
				valid={valid}
				isLoading={isLoading}
				transform={transform || readOnly}
				errorMessage={errorMessage}
				required={required}
				disabled={disabled || readOnly}				
				leftIcon={leftIcon}
				rightIcon={rightIcon}
				rightIconAriaLabel={rightIconAriaLabel}
				selectInput={selectInput}
				rightAdorment={rightAdorment}
				onRightIconClick={onRightIconClick}
			>
				<input
					id={id}
					type={type}
					name={name}
					value={value}
					required={required}
					readOnly={readOnly}
					disabled={disabled || readOnly}
					onMouseDown={
						readOnly
							? e => {
									e.preventDefault()
								}
							: undefined
					}
					aria-readonly={readOnly}
					tabIndex={readOnly ? -1 : 0}
					{...props}
				/>
			</InputBase>
		)
	}
)

Input.displayName = 'Input'
