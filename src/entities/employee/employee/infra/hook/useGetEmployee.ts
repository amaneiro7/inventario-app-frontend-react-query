import { useQuery } from '@tanstack/react-query'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { EmployeeGetter } from '../../application/EmployeeGetter'
import { type EmployeeDto } from '../../domain/dto/Employee.dto'
import { type EmployeeId } from '../../domain/value-object/EmployeeId'
import { EmployeeHttpRepository } from '../service/EmployeeHttpRepository'

const repository = new EmployeeHttpRepository()
const get = new EmployeeGetter(repository)

/**
 * Hook personalizado para obtener un empleado específico por su ID.
 */
export function useGetEmployee({ id }: { id: Primitives<EmployeeId> }): {
	data: EmployeeDto | undefined
	isLoading: boolean
	isError: boolean
	isNotFound: boolean
	refetch: () => Promise<unknown>
} {
	const { data, isLoading, isError, error, refetch } = useQuery({
		queryKey: ['employee', id],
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
