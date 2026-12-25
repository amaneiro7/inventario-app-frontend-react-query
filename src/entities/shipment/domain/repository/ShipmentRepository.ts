import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type ShipmentDto, type ShipmentPrimitives } from '../dto/Shipment.dto'
import { type ShipmentId } from '../value-object/ShipmentId'

export abstract class ShipmentRepository {
	abstract getById({ id }: { id: Primitives<ShipmentId> }): Promise<ShipmentDto>
	abstract getAll(queryParams?: string): Promise<Response<ShipmentDto>>
	abstract save({ payload }: { payload: ShipmentPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<ShipmentId>
		payload: ShipmentPrimitives
	}): Promise<{ message: string }>
}
