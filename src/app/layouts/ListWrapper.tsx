import { memo } from 'react'
import { Navigate, useLocation, useOutletContext } from 'react-router-dom'
import { listIndexPath } from './constants/LIST_ROUTES_METADATA'
import { ListWrapperRender } from './ListWrapperRender'
import { type RouterMetadata } from './types/metaData'

const ListWrapper = memo(() => {
	const { pathname } = useLocation()
	const isListIndex = pathname === listIndexPath
	const availableSubRoutesMetadata = useOutletContext<RouterMetadata[]>()

	if (isListIndex && availableSubRoutesMetadata?.length === 0) {
		return <Navigate to="/403" replace />
	}

	return <ListWrapperRender isListIndex={isListIndex} pathname={pathname} />
})

ListWrapper.displayName = 'ListWrapper'

export default ListWrapper
