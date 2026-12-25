import { type OperatingSystemParams } from '../domain/dto/OperatingSystem.dto'
import { OperatingSystem } from '../domain/entity/OperatingSystem'
import { type OperatingSystemRepository } from '../domain/repository/OperatingSystemRepository'
import { OperatingSystemId } from '../domain/value-object/OperatingSystemId'

export class OperatingSystemCreator {
	constructor(private readonly repository: OperatingSystemRepository) {}

	async create(params: OperatingSystemParams): Promise<{ message: string }> {
		const payload = OperatingSystem.create(params).toPrimitives()
		return params.id
			? await this.repository.update({
					id: new OperatingSystemId(params.id).value,
					payload
				})
			: await this.repository.save({ payload })
	}
}
