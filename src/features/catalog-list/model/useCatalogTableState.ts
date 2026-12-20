import { useCallback, useState } from 'react'
import { OrderTypes, type OrderType } from '@/entities/shared/domain/criteria/OrderType'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'

const DEFAULT_PAGE_SIZE = 25

export interface CatalogTableQueryState {
	searchValue: string
	debouncedSearch: string
	pageNumber: number
	pageSize: number
	orderBy?: string
	orderType?: Primitives<OrderType>
	handleSearchChange: (value: string) => void
	handleClearSearch: () => void
	handlePageChange: (page: number) => void
	handlePageSizeChange: (size: number) => void
	handleSort: (field: string) => Promise<void>
}

export function useCatalogTableState(): CatalogTableQueryState {
	const [searchValue, setSearchValue] = useState('')
	const [debouncedSearch] = useDebounce(searchValue.trim(), 300)
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
	const [orderBy, setOrderBy] = useState<string | undefined>('name')
	const [orderType, setOrderType] = useState<Primitives<OrderType> | undefined>(OrderTypes.ASC)

	const handleSearchChange = useCallback((value: string) => {
		setSearchValue(value)
		setPageNumber(1)
	}, [])

	const handleClearSearch = useCallback(() => {
		setSearchValue('')
		setPageNumber(1)
	}, [])

	const handlePageChange = useCallback((page: number) => {
		setPageNumber(Math.max(1, page))
	}, [])

	const handlePageSizeChange = useCallback((size: number) => {
		setPageSize(size)
		setPageNumber(1)
	}, [])

	const handleSort = useCallback(
		async (field: string) => {
			if (orderBy !== field) {
				setOrderBy(field)
				setOrderType(OrderTypes.ASC)
			} else if (orderType === OrderTypes.ASC) {
				setOrderType(OrderTypes.DESC)
			} else {
				setOrderBy(undefined)
				setOrderType(undefined)
			}
			setPageNumber(1)
		},
		[orderBy, orderType]
	)

	return {
		searchValue,
		debouncedSearch,
		pageNumber,
		pageSize,
		orderBy,
		orderType,
		handleSearchChange,
		handleClearSearch,
		handlePageChange,
		handlePageSizeChange,
		handleSort
	}
}
