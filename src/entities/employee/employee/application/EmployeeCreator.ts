import { type EmployeeParams } from '../domain/dto/Employee.dto'
import { Employee } from '../domain/entity/Employee'
import { type EmployeeRepository } from '../domain/repository/EmployeeRepository'
import { EmployeeId } from '../domain/value-object/EmployeeId'

export class EmployeeCreator {
	constructor(private readonly repository: EmployeeRepository) {}

	async create(params: EmployeeParams): Promise<{ message: string }> {
		const basePayload = Employee.create(params).toPrimitives()
		const payload =
			params.id && typeof params.version === 'number'
				? { ...basePayload, version: params.version }
				: basePayload

		return params.id
			? await this.repository.update({ id: new EmployeeId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
