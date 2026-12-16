import { useEffect, useState } from 'react'

export function useDebounce<T>(value: T, delay = 500): [T, boolean] {
	const [debounceValue, setDebounceValue] = useState<T>(value)

	useEffect(() => {
		const timeout = setTimeout(() => {
			setDebounceValue(value)
		}, delay)

		return () => clearTimeout(timeout)
	}, [value, delay])

	const loading = debounceValue !== value

	return [debounceValue, loading]
}
