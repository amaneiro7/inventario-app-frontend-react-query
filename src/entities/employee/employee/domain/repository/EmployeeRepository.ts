import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type Source } from '@/types/type'
import { type EmployeeDto, type EmployeeParams } from '../dto/Employee.dto'
import { type EmployeeSignatureDto } from '../dto/EmployeeSignature.dto'
import { type EmployeeId } from '../value-object/EmployeeId'

export abstract class EmployeeRepository {
	abstract getById({ id }: { id: Primitives<EmployeeId> }): Promise<EmployeeDto>
	abstract getAll(queryParams: string): Promise<Response<EmployeeDto>>
	abstract save({ payload }: { payload: EmployeeParams }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<EmployeeId>
		payload: EmployeeParams
	}): Promise<{ message: string }>
	abstract download({
		source,
		queryParams
	}: {
		source: Source
		queryParams?: string
	}): Promise<void>
	abstract get({ identifier }: { identifier: string }): Promise<EmployeeSignatureDto>
}
