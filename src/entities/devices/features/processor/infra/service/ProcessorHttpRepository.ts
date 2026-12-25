import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type ProcessorDto, type ProcessorPrimitives } from '../../domain/dto/Processor.dto'
import { processorUrl } from '../../domain/entity/baseUrl'
import { type ProcessorRepository } from '../../domain/repository/ProcessorRepository'
import { type ProcessorId } from '../../domain/value-object/ProcessorId'

export class ProcessorHttpRepository implements ProcessorRepository {
	async getById({ id }: { id: Primitives<ProcessorId> }): Promise<ProcessorDto> {
		return await fetching<ProcessorDto>({
			url: `${processorUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<ProcessorDto>> {
		const url = queryParams ? `${processorUrl}?${queryParams}` : processorUrl
		return await fetching<Response<ProcessorDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: ProcessorPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: processorUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<ProcessorId>
		payload: ProcessorPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${processorUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
