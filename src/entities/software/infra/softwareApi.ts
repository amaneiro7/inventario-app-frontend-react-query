import {
	type SoftwareAssignmentAssignPayload,
	type SoftwareAssignmentUnassignPayload,
	type SoftwareLicensePayload,
	type SoftwarePayload,
	type SoftwareQueryParams
} from '../domain/software.types'
import {
	type ApplySoftwareProfilePayload,
	type SoftwareProfilePayload,
	type SoftwareProfileQueryParams
} from '../domain/softwareProfile.types'
import { SoftwareAssignmentHttpRepository } from './service/SoftwareAssignmentHttpRepository'
import { SoftwareHttpRepository } from './service/SoftwareHttpRepository'
import { SoftwareLicenseHttpRepository } from './service/SoftwareLicenseHttpRepository'
import { SoftwareProfileHttpRepository } from './service/SoftwareProfileHttpRepository'

const softwareRepository = new SoftwareHttpRepository()
const licenseRepository = new SoftwareLicenseHttpRepository()
const assignmentRepository = new SoftwareAssignmentHttpRepository()
const profileRepository = new SoftwareProfileHttpRepository()

/**
 * Fachada de compatibilidad que delega en los repositorios HTTP DDD de Software.
 */
export const softwareApi = {
	getDashboard: () => softwareRepository.getDashboard(),
	listSoftware: (params: SoftwareQueryParams = {}) => softwareRepository.getAll(params),
	getSoftwareById: (id: string) => softwareRepository.getById(id),
	createSoftware: (payload: SoftwarePayload) => softwareRepository.save(payload),
	updateSoftware: (id: string, payload: Partial<SoftwarePayload>) =>
		softwareRepository.update(id, payload),
	deleteSoftware: (id: string) => softwareRepository.delete(id),

	listLicenses: (params: SoftwareQueryParams = {}) => licenseRepository.getAll(params),
	getLicenseById: (id: string) => licenseRepository.getById(id),
	createLicense: (payload: SoftwareLicensePayload) => licenseRepository.save(payload),
	updateLicense: (id: string, payload: Partial<SoftwareLicensePayload>) =>
		licenseRepository.update(id, payload),
	deleteLicense: (id: string) => licenseRepository.delete(id),

	listAssignments: (params: SoftwareQueryParams = {}) => assignmentRepository.getAll(params),
	getAssignmentById: (id: string) => assignmentRepository.getById(id),
	assignSoftware: (payload: SoftwareAssignmentAssignPayload) =>
		assignmentRepository.assign(payload),
	unassignSoftware: (id: string, payload: SoftwareAssignmentUnassignPayload) =>
		assignmentRepository.unassign(id, payload),

	listProfiles: (params: SoftwareProfileQueryParams = {}) => profileRepository.getAll(params),
	getProfileById: (id: string) => profileRepository.getById(id),
	createProfile: (payload: SoftwareProfilePayload) => profileRepository.save(payload),
	updateProfile: (id: string, payload: Partial<SoftwareProfilePayload> & { version: number }) =>
		profileRepository.update(id, payload),
	deleteProfile: (id: string) => profileRepository.delete(id),
	getDeviceCompliance: (deviceId: string) => profileRepository.getDeviceCompliance(deviceId),
	applyProfilesToDevice: (deviceId: string, payload: ApplySoftwareProfilePayload = {}) =>
		profileRepository.applyToDevice(deviceId, payload)
}
