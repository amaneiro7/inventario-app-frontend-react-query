import { HttpError } from './HttpError'

/**
 * Representa un error HTTP 409 Conflict.
 * Se lanza cuando ocurre un conflicto de concurrencia optimista (versión desactualizada).
 */
export class ConflictError extends HttpError {
	constructor(
		message: string = 'El registro fue modificado por otro usuario. Recarga los datos antes de intentar guardar nuevamente.',
		statusCode: number = 409,
		public readonly details?: Record<string, unknown>
	) {
		super(message, statusCode, details)
		this.name = 'ConflictError'
		Object.setPrototypeOf(this, ConflictError.prototype)
	}
}
