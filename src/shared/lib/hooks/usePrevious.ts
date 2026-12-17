import { useState } from 'react'
import { isDeepEqual } from '../utils/isDeepEqual'

export function usePrevious<T>(value: T): T | undefined {
	const [state, setState] = useState<{ current: T; previous: T | undefined }>(() => ({
		current: structuredClone(value),
		previous: undefined
	}))

	if (!Object.is(state.current, value) && !isDeepEqual(state.current, value)) {
		setState({
			previous: state.current,
			current: structuredClone(value)
		})
	}

	return state.previous
}
