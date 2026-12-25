import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type ShipmentDto, type ShipmentPrimitives } from '../../domain/dto/Shipment.dto'
import { shipmentUrl } from '../../domain/entity/baseUrl'
import { ShipmentRepository } from '../../domain/repository/ShipmentRepository'
import { type ShipmentId } from '../../domain/value-object/ShipmentId'

export class ShipmentHttpRepository extends ShipmentRepository {
	async getById({ id }: { id: Primitives<ShipmentId> }): Promise<ShipmentDto> {
		return await fetching<ShipmentDto>({
			url: `${shipmentUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<ShipmentDto>> {
		const url = queryParams ? `${shipmentUrl}?${queryParams}` : shipmentUrl
		return await fetching<Response<ShipmentDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: ShipmentPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: shipmentUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<ShipmentId>
		payload: ShipmentPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${shipmentUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
