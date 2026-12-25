import { type ShipmentParams } from '../domain/dto/Shipment.dto'
import { Shipment } from '../domain/entity/Shipment'
import { type ShipmentRepository } from '../domain/repository/ShipmentRepository'
import { ShipmentId } from '../domain/value-object/ShipmentId'

export class ShipmentCreator {
	constructor(private readonly repository: ShipmentRepository) {}

	async create(params: ShipmentParams): Promise<{ message: string }> {
		if (params.id) {
			const payload = Shipment.fromPrimitives(params).toPrimitives()
			return await this.repository.update({
				id: new ShipmentId(params.id).value,
				payload
			})
		}

		const payload = Shipment.create(params).toPrimitives()
		return await this.repository.save({ payload })
	}
}
