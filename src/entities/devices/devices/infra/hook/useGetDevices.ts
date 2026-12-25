import { useQuery } from '@tanstack/react-query'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { DeviceGetter } from '../../application/DeviceGetter'
import { DeviceHttpRepository } from '../service/DeviceHttpRepository'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type DeviceId } from '../../domain/value-object/DeviceId'
import { type DeviceDto } from '../../domain/dto/Device.dto'

const repository = new DeviceHttpRepository()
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
	isForbidden: boolean
	errorMessage?: string
	refetch: () => Promise<unknown>
} {
	const { data, isLoading, isError, error, refetch } = useQuery({
		queryKey: ['device', id],
		queryFn: () => get.execute({ id }),
		enabled: Boolean(id),
		retry: (failureCount, err) => {
			if (err instanceof NotFoundError || err instanceof ForbiddenError) {
				return false
			}
			return failureCount < 3
		}
	})

	return {
		data,
		isLoading,
		isError,
		isNotFound: isError && error instanceof NotFoundError,
		isForbidden: isError && error instanceof ForbiddenError,
		errorMessage: error instanceof Error ? error.message : undefined,
		refetch
	}
}
