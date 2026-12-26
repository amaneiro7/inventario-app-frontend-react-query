import { memo } from 'react'
import type {
	TicketFormFieldOption,
	TicketFormFieldSchema
} from '@/entities/ticket/domain/ticketCatalog.types'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { Textarea } from '@/shared/ui/Input/Textarea'
import { cn } from '@/shared/lib/utils'

function normalizeOption(option: TicketFormFieldOption): { label: string; value: string } {
	if (typeof option === 'string') {
		return { label: option, value: option }
	}
	return option
}

export function buildInitialCustomFields(
	schema: TicketFormFieldSchema[] | null | undefined
): Record<string, unknown> {
	const result: Record<string, unknown> = {}
	if (!Array.isArray(schema)) return result

	for (const field of schema) {
		if (field.defaultValue !== undefined) {
			result[field.name] = field.defaultValue
		} else if (field.type === 'multiselect') {
			result[field.name] = []
		} else if (field.type === 'boolean' || field.type === 'checkbox') {
			result[field.name] = false
		} else {
			result[field.name] = ''
		}
	}
	return result
}

export function validateTicketCustomFields(
	schema: TicketFormFieldSchema[] | null | undefined,
	values: Record<string, unknown>
): Record<string, string> {
	const errors: Record<string, string> = {}
	if (!Array.isArray(schema)) return errors

	for (const field of schema) {
		const raw = values[field.name]

		if (field.type === 'multiselect') {
			const selected = Array.isArray(raw) ? raw : []
			if (field.required && selected.length === 0) {
				errors[field.name] = `Debes seleccionar al menos una opción en "${field.label}".`
			}
			continue
		}

		if (field.type === 'boolean' || field.type === 'checkbox') {
			if (field.required && raw !== true) {
				errors[field.name] = `Debes aceptar o marcar "${field.label}".`
			}
			continue
		}

		if (field.type === 'number') {
			const isEmpty = raw === '' || raw === null || raw === undefined
			if (field.required && isEmpty) {
				errors[field.name] = `El campo "${field.label}" es obligatorio.`
				continue
			}
			if (!isEmpty) {
				const num = Number(raw)
				if (Number.isNaN(num)) {
					errors[field.name] = `"${field.label}" debe ser un número válido.`
					continue
				}
				if (field.min !== undefined && num < field.min) {
					errors[field.name] = `"${field.label}" no puede ser menor que ${field.min}.`
				} else if (field.max !== undefined && num > field.max) {
					errors[field.name] = `"${field.label}" no puede ser mayor que ${field.max}.`
				}
			}
			continue
		}

		const text = typeof raw === 'string' ? raw.trim() : String(raw ?? '').trim()
		if (field.required && !text) {
			errors[field.name] = `El campo "${field.label}" es obligatorio.`
		}
	}

	return errors
}

interface TicketDynamicFormFieldsProps {
	schema: TicketFormFieldSchema[] | null | undefined
	values: Record<string, unknown>
	errors: Record<string, string>
	disabled?: boolean
	onChange: (name: string, value: unknown) => void
}

export const TicketDynamicFormFields = memo(
	({ schema, values, errors, disabled = false, onChange }: TicketDynamicFormFieldsProps) => {
		if (!Array.isArray(schema) || schema.length === 0) {
			return null
		}

		return (
			<div
				data-tour="ticket-form-dynamic"
				className="border-border bg-muted/20 space-y-4 rounded-xl border p-4"
			>
				<h4 className="text-foreground text-sm font-semibold">Datos adicionales</h4>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					{schema.map(field => {
						const fieldId = `ticket-custom-${field.name}`
						const error = errors[field.name]
						const value = values[field.name]
						const isFullWidth =
							field.type === 'textarea' || field.type === 'multiselect'

						return (
							<div
								key={field.name}
								className={cn('space-y-1', isFullWidth && 'sm:col-span-2')}
							>
								{field.type === 'boolean' || field.type === 'checkbox' ? (
									<label
										htmlFor={fieldId}
										className="flex cursor-pointer items-start gap-2.5 text-sm"
									>
										<input
											id={fieldId}
											type="checkbox"
											checked={Boolean(value)}
											disabled={disabled}
											onChange={event =>
												onChange(field.name, event.target.checked)
											}
											className="accent-azul mt-0.5 h-4 w-4 rounded"
										/>
										<span>
											<span className="text-foreground font-medium">
												{field.label}
												{field.required && (
													<span className="text-destructive ml-0.5">
														*
													</span>
												)}
											</span>
											{field.helperText && (
												<span className="text-muted-foreground block text-xs">
													{field.helperText}
												</span>
											)}
										</span>
									</label>
								) : field.type === 'multiselect' ? (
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
												const current = Array.isArray(value)
													? (value as string[])
													: []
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
																	: current.filter(
																			v => v !== opt.value
																		)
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
											<p className="text-muted-foreground text-xs">
												{field.helperText}
											</p>
										)}
									</fieldset>
								) : field.type === 'textarea' ? (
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
											onChange={event =>
												onChange(field.name, event.target.value)
											}
										/>
										{field.helperText && !error && (
											<p className="text-muted-foreground text-xs">
												{field.helperText}
											</p>
										)}
									</>
								) : field.type === 'select' ? (
									<>
										<FloatingSelect
											id={fieldId}
											name={field.name}
											label={field.label}
											value={String(value ?? '')}
											disabled={disabled}
											required={field.required}
											onChange={event =>
												onChange(field.name, event.target.value)
											}
										>
											<option value="">
												{field.placeholder || 'Seleccionar...'}
											</option>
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
											<p className="text-muted-foreground text-xs">
												{field.helperText}
											</p>
										)}
									</>
								) : (
									<>
										<Input
											id={fieldId}
											name={field.name}
											label={field.label}
											type={
												field.type === 'number'
													? 'number'
													: field.type === 'date'
														? 'date'
														: 'text'
											}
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
													field.type === 'number' &&
														event.target.value !== ''
														? Number(event.target.value)
														: event.target.value
												)
											}
										/>
										{field.helperText && !error && (
											<p className="text-muted-foreground text-xs">
												{field.helperText}
											</p>
										)}
									</>
								)}

								{error &&
									(field.type === 'boolean' ||
										field.type === 'checkbox' ||
										field.type === 'multiselect') && (
										<p role="alert" className="text-destructive text-xs">
											{error}
										</p>
									)}
							</div>
						)
					})}
				</div>
			</div>
		)
	}
)

TicketDynamicFormFields.displayName = 'TicketDynamicFormFields'
