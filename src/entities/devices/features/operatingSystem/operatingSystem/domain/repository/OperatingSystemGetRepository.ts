import { GetRepository } from '@/entities/shared/domain/repository/GetterRepository.abstract'
import { type OperatingSystemDto } from '../dto/OperatingSystem.dto'
import { type OperatingSystemId } from '../value-object/OperatingSystemId'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'

export abstract class OperatingSystemGetRepository extends GetRepository<
	Primitives<OperatingSystemId>,
	OperatingSystemDto
> {}
