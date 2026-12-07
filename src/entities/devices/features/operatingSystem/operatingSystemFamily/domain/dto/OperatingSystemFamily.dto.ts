import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type OperatingSystemFamilyId } from '../value-object/OperatingSystemFamilyId'
import { type OperatingSystemFamilyName } from '../value-object/OperatingSystemFamilyName'

/**
 * @interface OperatingSystemFamily
 * @description Representa la entidad de dominio `OperatingSystemFamily` con sus propiedades básicas.
 * @property {Primitives<OperatingSystemFamilyId>} id - El identificador único del sistema operativo.
 * @property {Primitives<OperatingSystemFamilyName>} name - El nombre del sistema operativo.
 */
export interface OperatingSystemFamily {
	id: Primitives<OperatingSystemFamilyId>
	name: Primitives<OperatingSystemFamilyName>
}

/**
 * @typedef {Object} OperatingSystemFamilyDto
 * @description Data Transfer Object (DTO) para una entidad `OperatingSystemFamily`.
 * @extends {OperatingSystemFamily}
 */
export type OperatingSystemFamilyDto = OperatingSystemFamily
