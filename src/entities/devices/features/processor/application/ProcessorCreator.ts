import { type ProcessorParams } from '../domain/dto/Processor.dto'
import { Processor } from '../domain/entity/Processor'
import { type ProcessorRepository } from '../domain/repository/ProcessorRepository'
import { ProcessorId } from '../domain/value-object/ProcessorId'

export class ProcessorCreator {
	constructor(private readonly repository: ProcessorRepository) {}

	async create(params: ProcessorParams): Promise<{ message: string }> {
		const payload = Processor.create(params).toPrimitives()
		return params.id
			? await this.repository.update({ id: new ProcessorId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
