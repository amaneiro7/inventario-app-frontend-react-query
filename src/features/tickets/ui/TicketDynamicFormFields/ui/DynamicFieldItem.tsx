import { memo } from 'react'
import type { TicketFormFieldSchema } from '@/entities/ticket/domain/ticketCatalog.types'
import { cn } from '@/shared/lib/utils'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { Textarea } from '@/shared/ui/Input/Textarea'
import { normalizeOption } from '../utils/customFieldsSchema'

interface DynamicFieldItemProps {
	field: TicketFormFieldSchema
	value: unknown
	error?: string
	disabled: boolean
	onChange: (name: string, value: unknown) => void
}

/**
 * Renderiza un campo individual del esquema dinámico de tickets según su tipo.
 */
export const DynamicFieldItem = memo(
	({ field, value, error, disabled, onChange }: DynamicFieldItemProps) => {
		const fieldId = `ticket-custom-${field.name}`
		const isFullWidth = field.type === 'textarea' || field.type === 'multiselect'

		const renderControl = () => {
			if (field.type === 'boolean' || field.type === 'checkbox') {
				return (
					<>
						<label
							htmlFor={fieldId}
							className="flex cursor-pointer items-start gap-2.5 text-sm"
						>
							<input
								id={fieldId}
								type="checkbox"
								checked={Boolean(value)}
								disabled={disabled}
								onChange={event => onChange(field.name, event.target.checked)}
								className="accent-azul mt-0.5 h-4 w-4 rounded"
							/>
							<span>
								<span className="text-foreground font-medium">
									{field.label}
									{field.required && (
										<span className="text-destructive ml-0.5">*</span>
									)}
								</span>
								{field.helperText && (
									<span className="text-muted-foreground block text-xs">
										{field.helperText}
									</span>
								)}
							</span>
						</label>
						{error && (
							<p role="alert" className="text-destructive text-xs">
								{error}
							</p>
						)}
					</>
				)
			}

			if (field.type === 'multiselect') {
				const current = Array.isArray(value) ? (value as string[]) : []
				return (
					<>
						<fieldset className="space-y-2">
							<legend className="text-foreground text-xs font-semibold">
								{field.label}
								{field.required && (
									<span className="text-destructive ml-0.5">*</span>
								)}
							</legend>
							<div className="flex flex-wrap gap-2">
								{(field.options ?? []).map(rawOpt => {
									const opt = normalizeOption(rawOpt)
									const checked = current.includes(opt.value)
									return (
										<label
											key={opt.value}
											className={cn(
												'border-border flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-colors',
												checked
													? 'border-azul bg-azul/10 text-foreground font-medium'
													: 'bg-background hover:bg-muted'
											)}
										>
											<input
												type="checkbox"
												checked={checked}
												disabled={disabled}
												onChange={event => {
													const next = event.target.checked
														? [...current, opt.value]
														: current.filter(v => v !== opt.value)
													onChange(field.name, next)
												}}
												className="accent-azul h-3.5 w-3.5 rounded"
											/>
											<span>{opt.label}</span>
										</label>
									)
								})}
							</div>
							{field.helperText && (
								<p className="text-muted-foreground text-xs">{field.helperText}</p>
							)}
						</fieldset>
						{error && (
							<p role="alert" className="text-destructive text-xs">
								{error}
							</p>
						)}
					</>
				)
			}

			if (field.type === 'textarea') {
				return (
					<>
						<Textarea
							id={fieldId}
							name={field.name}
							label={field.label}
							rows={3}
							value={String(value ?? '')}
							disabled={disabled}
							required={field.required}
							placeholder={field.placeholder}
							error={Boolean(error)}
							errorMessage={error}
							onChange={event => onChange(field.name, event.target.value)}
						/>
						{field.helperText && !error && (
							<p className="text-muted-foreground text-xs">{field.helperText}</p>
						)}
					</>
				)
			}

			if (field.type === 'select') {
				return (
					<>
						<FloatingSelect
							id={fieldId}
							name={field.name}
							label={field.label}
							value={String(value ?? '')}
							disabled={disabled}
							required={field.required}
							onChange={event => onChange(field.name, event.target.value)}
						>
							<option value="">{field.placeholder || 'Seleccionar...'}</option>
							{(field.options ?? []).map(rawOpt => {
								const opt = normalizeOption(rawOpt)
								return (
									<option key={opt.value} value={opt.value}>
										{opt.label}
									</option>
								)
							})}
						</FloatingSelect>
						{error && (
							<p role="alert" className="text-destructive text-xs">
								{error}
							</p>
						)}
						{field.helperText && !error && (
							<p className="text-muted-foreground text-xs">{field.helperText}</p>
						)}
					</>
				)
			}

			const inputType =
				field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'

			return (
				<>
					<Input
						id={fieldId}
						name={field.name}
						label={field.label}
						type={inputType}
						value={String(value ?? '')}
						disabled={disabled}
						required={field.required}
						min={field.min}
						max={field.max}
						placeholder={field.placeholder}
						transform={field.type === 'date'}
						error={Boolean(error)}
						errorMessage={error}
						onChange={event =>
							onChange(
								field.name,
								field.type === 'number' && event.target.value !== ''
									? Number(event.target.value)
									: event.target.value
							)
						}
					/>
					{field.helperText && !error && (
						<p className="text-muted-foreground text-xs">{field.helperText}</p>
					)}
				</>
			)
		}

		return (
			<div className={cn('space-y-1', isFullWidth && 'sm:col-span-2')}>
				{renderControl()}
			</div>
		)
	}
)

DynamicFieldItem.displayName = 'DynamicFieldItem'
