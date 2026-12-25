import { useQuery } from '@tanstack/react-query'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { LocationGetter } from '../../application/LocationGetter'
import { type LocationDto } from '../../domain/dto/Location.dto'
import { type LocationId } from '../../domain/value-object/LocationId'
import { LocationHttpRepository } from '../service/LocationHttpRepository'

const repository = new LocationHttpRepository()
const get = new LocationGetter(repository)

/**
 * Hook personalizado para obtener una ubicación física específica por su ID.
 */
export function useGetLocation({ id }: { id: Primitives<LocationId> }): {
	data: LocationDto | undefined
	isLoading: boolean
	isError: boolean
	isNotFound: boolean
	refetch: () => Promise<unknown>
} {
	const { data, isLoading, isError, error, refetch } = useQuery({
		queryKey: ['location', id],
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
