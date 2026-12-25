import type { EmployeeSignatureDto } from '../domain/dto/EmployeeSignature.dto'
import type { EmployeeRepository } from '../domain/repository/EmployeeRepository'

export class EmployeeGetSignatureInfo {
	constructor(private readonly employeeRepository: EmployeeRepository) {}

	async execute({ identifier }: { identifier: string }): Promise<EmployeeSignatureDto> {
		return await this.employeeRepository.get({ identifier })
	}
}
