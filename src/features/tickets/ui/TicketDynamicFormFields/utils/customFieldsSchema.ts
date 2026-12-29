import type {
	TicketFormFieldOption,
	TicketFormFieldSchema
} from '@/entities/ticket/domain/ticketCatalog.types'

/**
 * Normaliza una opción de campo dinámico (string u objeto etiqueta/valor) a `{ label, value }`.
 */
export function normalizeOption(option: TicketFormFieldOption): { label: string; value: string } {
	if (typeof option === 'string') {
		return { label: option, value: option }
	}
	return option
}

/**
 * Construye el mapa inicial de valores para los campos personalizados definidos en el esquema.
 */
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

/**
 * Valida los valores actuales de los campos personalizados contra las reglas del esquema.
 */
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
