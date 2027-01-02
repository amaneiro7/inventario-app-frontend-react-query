import { fetching } from '@/shared/api/api'
import { signatureClientId } from '@/shared/config'
import { employeeUrl } from '../../domain/entity/baseUrl'
import type { Response } from '@/entities/shared/domain/methods/Response'
import type { Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import type { Source } from '@/types/type'
import type { EmployeeDto, EmployeeParams } from '../../domain/dto/Employee.dto'
import type { EmployeeSignatureDto } from '../../domain/dto/EmployeeSignature.dto'
import type { EmployeeRepository } from '../../domain/repository/EmployeeRepository'
import type { EmployeeId } from '../../domain/value-object/EmployeeId'

export class EmployeeHttpRepository implements EmployeeRepository {
	async getById({ id }: { id: Primitives<EmployeeId> }): Promise<EmployeeDto> {
		return await fetching<EmployeeDto>({
			url: `${employeeUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams: string): Promise<Response<EmployeeDto>> {
		const url = queryParams ? `${employeeUrl}?${queryParams}` : employeeUrl
		return await fetching<Response<EmployeeDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: EmployeeParams }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: employeeUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<EmployeeId>
		payload: EmployeeParams
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${employeeUrl}/${encodeURIComponent(id)}`,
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
				url: `${employeeUrl}/download?${queryParams}`
			},
			source
		)
	}

	async get({ identifier }: { identifier: string }): Promise<EmployeeSignatureDto> {
		return await fetching<EmployeeSignatureDto>({
			url: `public/employees/signature/${encodeURIComponent(identifier)}`,
			method: 'GET',
			headers: {
				'x-client-id': signatureClientId
			}
		})
	}
}
