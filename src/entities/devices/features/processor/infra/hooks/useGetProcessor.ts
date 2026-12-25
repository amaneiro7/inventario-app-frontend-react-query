import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ProcessorHttpRepository } from '../service/ProcessorHttpRepository'
import { ProcessorGetter } from '../../application/ProcessorGetter'
import { type ProcessorId } from '../../domain/value-object/ProcessorId'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'

export function useGetProcessor({ id }: { id: Primitives<ProcessorId> }) {
	const repository = useMemo(() => new ProcessorHttpRepository(), [])
	const get = useMemo(() => new ProcessorGetter(repository), [repository])
	const { data, isLoading, isError } = useQuery({
		queryKey: ['processor', id],
		queryFn: () => get.execute({ id })
	})

	return {
		data,
		isLoading,
		isError
	}
}
