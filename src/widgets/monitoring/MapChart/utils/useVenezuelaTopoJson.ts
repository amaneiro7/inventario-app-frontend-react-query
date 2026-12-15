import { useQuery } from '@tanstack/react-query'
import type { GeoJsonObject } from 'geojson'

const fetchVenezuelaTopoJson = async (): Promise<GeoJsonObject> => {
	const response = await fetch('/maps/venezuelaState.json')
	if (!response.ok) {
		throw new Error(`Error al cargar el mapa de Venezuela (${response.status})`)
	}
	return response.json() as Promise<GeoJsonObject>
}

export function useVenezuelaTopoJson() {
	const { data, isLoading, error } = useQuery({
		queryKey: ['maps', 'venezuela-state'],
		queryFn: fetchVenezuelaTopoJson,
		staleTime: Infinity,
		gcTime: Infinity
	})

	return {
		data: data ?? null,
		loading: isLoading,
		error: (error as Error | null) ?? null
	}
}
