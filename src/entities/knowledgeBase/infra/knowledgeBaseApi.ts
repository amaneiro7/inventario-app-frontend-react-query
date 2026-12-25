import {
	type KnowledgeBaseQueryParams,
	type KnownErrorPayload,
	type KnownErrorStatus,
	type ManualJsonPayload,
	type ManualStatus
} from '../domain/knowledgeBase.types'
import { KnownErrorHttpRepository } from './service/KnownErrorHttpRepository'
import { ManualHttpRepository } from './service/ManualHttpRepository'

const manualRepository = new ManualHttpRepository()
const knownErrorRepository = new KnownErrorHttpRepository()

/**
 * Fachada de compatibilidad que delega en los repositorios HTTP DDD de Base de Conocimiento.
 */
export const knowledgeBaseApi = {
	getDashboard: () => manualRepository.getDashboard(),
	listManuals: (params: KnowledgeBaseQueryParams = {}) => manualRepository.getAll(params),
	getManualById: (id: string) => manualRepository.getById(id),
	createManual: (body: FormData | ManualJsonPayload) => manualRepository.save(body),
	updateManual: (id: string, body: FormData | Partial<ManualJsonPayload>) =>
		manualRepository.update(id, body),
	publishManual: (id: string, status: ManualStatus = 'PUBLISHED') =>
		manualRepository.publish(id, status),
	deleteManual: (id: string) => manualRepository.delete(id),
	downloadManualPdf: (id: string, fallbackName: string) =>
		manualRepository.downloadPdf(id, fallbackName),

	listKnownErrors: (params: KnowledgeBaseQueryParams = {}) => knownErrorRepository.getAll(params),
	getKnownErrorById: (id: string) => knownErrorRepository.getById(id),
	createKnownError: (payload: KnownErrorPayload) => knownErrorRepository.save(payload),
	updateKnownError: (id: string, payload: Partial<KnownErrorPayload>) =>
		knownErrorRepository.update(id, payload),
	incrementKnownErrorOccurrence: (id: string) => knownErrorRepository.incrementOccurrence(id),
	verifyKnownError: (id: string, status: KnownErrorStatus = 'ACTIVE') =>
		knownErrorRepository.verify(id, status),
	deleteKnownError: (id: string) => knownErrorRepository.delete(id)
}
