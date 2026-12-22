import { SaveRepository } from '@/entities/shared/domain/repository/SaveRepository'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type OperatingSystemId } from '../value-object/OperatingSystemId'
import { type OperatingSystemPrimitives } from '../dto/OperatingSystem.dto'

export abstract class OperatingSystemSaveRepository extends SaveRepository<
	Primitives<OperatingSystemId>,
	OperatingSystemPrimitives
> {}
