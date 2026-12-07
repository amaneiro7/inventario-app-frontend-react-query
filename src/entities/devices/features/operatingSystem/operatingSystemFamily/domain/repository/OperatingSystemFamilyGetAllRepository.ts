import { GetAllRepository } from '@/entities/shared/domain/repository/GetAllRepository.abstract'
import { type OperatingSystemFamilyDto } from '../dto/OperatingSystemFamily.dto'

/**
 * @abstract
 * @class OperatingSystemFamilyGetAllRepository
 * @extends {GetAllRepository<OperatingSystemFamilyDto>}
 * @description Contrato (interfaz abstracta) para un repositorio que permite obtener todos los sistemas operativos.
 * Define el método `getAll` que debe ser implementado por los adaptadores de infraestructura.
 */
export abstract class OperatingSystemFamilyGetAllRepository extends GetAllRepository<OperatingSystemFamilyDto> {}
