import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type CargoDto, type CargoPrimitives } from '../../domain/dto/Cargo.dto'
import { cargoUrl } from '../../domain/entity/baseUrl'
import { type CargoRepository } from '../../domain/repository/CargoRepository'
import { type CargoId } from '../../domain/value-object/CargoId'

export class CargoHttpRepository implements CargoRepository {
	async getById({ id }: { id: Primitives<CargoId> }): Promise<CargoDto> {
		return await fetching<CargoDto>({
			url: `${cargoUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<CargoDto>> {
		const url = queryParams ? `${cargoUrl}?${queryParams}` : cargoUrl
		return await fetching<Response<CargoDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: CargoPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: cargoUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<CargoId>
		payload: CargoPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${cargoUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
