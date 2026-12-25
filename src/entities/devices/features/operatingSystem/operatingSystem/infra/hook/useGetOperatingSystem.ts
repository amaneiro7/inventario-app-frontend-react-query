import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { OperatingSystemHttpRepository } from '../service/OperatingSystemHttpRepository'
import { OperatingSystemGetter } from '../../application/OperatingSystemGetter'
import type { OperatingSystemId } from '../../domain/value-object/OperatingSystemId'
import type { Primitives } from '@/entities/shared/domain/value-objects/Primitives'

export function useGetOperatingSystem({ id }: { id: Primitives<OperatingSystemId> }) {
	const repository = useMemo(() => new OperatingSystemHttpRepository(), [])
	const get = useMemo(() => new OperatingSystemGetter(repository), [repository])
	const { data, isLoading, isError } = useQuery({
		queryKey: ['operatingSystem', id],
		queryFn: () => get.execute({ id })
	})

	return {
		data,
		isLoading,
		isError
	}
}
