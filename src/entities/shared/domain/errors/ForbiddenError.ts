import { HttpError } from './HttpError'

/**
 * Representa un error HTTP 403 Forbidden.
 * Se lanza cuando el usuario no posee permisos o alcance ABAC para la operación solicitada.
 */
export class ForbiddenError extends HttpError {
	constructor(
		message: string = 'No tienes permiso para realizar esta acción.',
		statusCode: number = 403,
		public readonly details?: Record<string, unknown>
	) {
		super(message, statusCode, details)
		this.name = 'ForbiddenError'
		Object.setPrototypeOf(this, ForbiddenError.prototype)
	}
}
