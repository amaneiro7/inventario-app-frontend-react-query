import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type Source } from '@/types/type'
import { type DeviceDto, type DevicePrimitives } from '../dto/Device.dto'
import { type DeviceId } from '../value-object/DeviceId'

export abstract class DeviceRepository {
	abstract getById({ id }: { id: Primitives<DeviceId> }): Promise<DeviceDto>
	abstract getAll(queryParams: string): Promise<Response<DeviceDto>>
	abstract save({ payload }: { payload: DevicePrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<DeviceId>
		payload: DevicePrimitives
	}): Promise<{ message: string }>
	abstract download({
		source,
		queryParams
	}: {
		source: Source
		queryParams?: string
	}): Promise<void>
}
