import { type Response } from '@/entities/shared/domain/methods/Response'
import {
	type ApplySoftwareProfilePayload,
	type ApplySoftwareProfileResponse,
	type DeviceSoftwareComplianceDto,
	type SoftwareProfileDto,
	type SoftwareProfilePayload,
	type SoftwareProfileQueryParams
} from '../softwareProfile.types'

export abstract class SoftwareProfileRepository {
	abstract getAll(params?: SoftwareProfileQueryParams): Promise<Response<SoftwareProfileDto>>
	abstract getById(id: string): Promise<SoftwareProfileDto>
	abstract save(
		payload: SoftwareProfilePayload
	): Promise<{ message: string; data?: SoftwareProfileDto }>
	abstract update(
		id: string,
		payload: Partial<SoftwareProfilePayload> & { version: number }
	): Promise<{ message: string; data?: SoftwareProfileDto }>
	abstract delete(id: string): Promise<{ message: string }>
	abstract getDeviceCompliance(deviceId: string): Promise<DeviceSoftwareComplianceDto>
	abstract applyToDevice(
		deviceId: string,
		payload?: ApplySoftwareProfilePayload
	): Promise<ApplySoftwareProfileResponse>
}
