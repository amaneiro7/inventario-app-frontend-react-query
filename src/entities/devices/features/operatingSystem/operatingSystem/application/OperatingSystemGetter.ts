import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type OperatingSystemDto } from '../domain/dto/OperatingSystem.dto'
import { type OperatingSystemId } from '../domain/value-object/OperatingSystemId'
import { GetBaseService } from '@/entities/shared/domain/methods/getter.abstract'

/**
 * @class OperatingSystemGetter
 * @extends {GetBaseService<Primitives<OperatingSystemId>, OperatingSystemDto>}
 * @description Servicio de aplicación para obtener una entidad `OperatingSystem` por su ID.
 * Extiende de `GetBaseService` para reutilizar la lógica común de obtención por ID.
 */
export class OperatingSystemGetter extends GetBaseService<Primitives<OperatingSystemId>, OperatingSystemDto> {}
