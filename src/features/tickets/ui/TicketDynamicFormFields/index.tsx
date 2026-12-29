import { memo } from 'react'
import type { TicketFormFieldSchema } from '@/entities/ticket/domain/ticketCatalog.types'
import { DynamicFieldItem } from './ui/DynamicFieldItem'

export {
	buildInitialCustomFields,
	validateTicketCustomFields
} from './utils/customFieldsSchema'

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
					{schema.map(field => (
						<DynamicFieldItem
							key={field.name}
							field={field}
							value={values[field.name]}
							error={errors[field.name]}
							disabled={disabled}
							onChange={onChange}
						/>
					))}
				</div>
			</div>
		)
	}
)

TicketDynamicFormFields.displayName = 'TicketDynamicFormFields'
