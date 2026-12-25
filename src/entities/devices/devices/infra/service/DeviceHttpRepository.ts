import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type Source } from '@/types/type'
import { type DeviceDto, type DevicePrimitives } from '../../domain/dto/Device.dto'
import { deviceUrl } from '../../domain/entity/baseUrl'
import { type DeviceRepository } from '../../domain/repository/DeviceRepository'
import { type DeviceId } from '../../domain/value-object/DeviceId'

export class DeviceHttpRepository implements DeviceRepository {
	async getById({ id }: { id: Primitives<DeviceId> }): Promise<DeviceDto> {
		return await fetching<DeviceDto>({
			url: `${deviceUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams: string): Promise<Response<DeviceDto>> {
		const url = queryParams ? `${deviceUrl}?${queryParams}` : deviceUrl
		return await fetching<Response<DeviceDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: DevicePrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: deviceUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<DeviceId>
		payload: DevicePrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${deviceUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async download({
		source,
		queryParams
	}: {
		source: Source
		queryParams?: string
	}): Promise<void> {
		return await fetching(
			{
				method: 'GET',
				url: `${deviceUrl}/download?${queryParams}`
			},
			source
		)
	}
}
