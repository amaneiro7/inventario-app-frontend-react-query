import { useQuery } from '@tanstack/react-query'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { DeviceGetter } from '../../application/DeviceGetter'
import { DeviceGetService } from '../service/deviceGet.service'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type DeviceId } from '../../domain/value-object/DeviceId'
import { type DeviceDto } from '../../domain/dto/Device.dto'

const repository = new DeviceGetService()
const get = new DeviceGetter(repository)

/**
 * `useGetDevice`
 * @function
 * @description Hook personalizado para obtener un dispositivo específico por su ID.
 * Utiliza `react-query` para la gestión de la caché y el estado de la petición.
 */
export function useGetDevice({ id }: { id: Primitives<DeviceId> }): {
	data: DeviceDto | undefined
	isLoading: boolean
	isError: boolean
	isNotFound: boolean
	refetch: () => Promise<unknown>
} {
	const { data, isLoading, isError, error, refetch } = useQuery({
		queryKey: ['device', id],
		queryFn: () => get.execute({ id }),
		enabled: Boolean(id)
	})

	return {
		data,
		isLoading,
		isError,
		isNotFound: isError && error instanceof NotFoundError,
		refetch
	}
}
