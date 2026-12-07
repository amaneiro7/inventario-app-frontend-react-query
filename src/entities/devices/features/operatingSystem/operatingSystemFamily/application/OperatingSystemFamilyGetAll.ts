import { GetAllBaseService } from '@/entities/shared/domain/methods/getAll.abstract'
import { type OperatingSystemFamilyDto } from '../domain/dto/OperatingSystemFamily.dto'

/**
 * @class OperatingSystemFamilyGetAll
 * @extends {GetAllBaseService<OperatingSystemFamilyDto>}
 * @description Servicio de aplicación para obtener todas las entidades `OperatingSystemFamily`.
 * Extiende de `GetAllBaseService` para reutilizar la lógica común de obtención de todos los elementos.
 */
export class OperatingSystemFamilyGetAll extends GetAllBaseService<OperatingSystemFamilyDto> {}
