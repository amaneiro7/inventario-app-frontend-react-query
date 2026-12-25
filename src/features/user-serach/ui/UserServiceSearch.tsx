import { memo, useMemo, useState } from 'react'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { useGetAllUser } from '@/entities/user/infra/hooks/useGetAlUser'
import {
	USER_TYPE_LABELS,
	UserTypeEnum
} from '@/entities/user/domain/value-objects/UserType'
import { SearchInput } from '@/shared/ui/Input/Search'
import { UserRenderOption } from '@/shared/ui/Input/Combobox/RenderOption/UserRenderOption'
import { type UserFilters } from '@/entities/user/application/createUserQueryParams'

export const UserServiceSearch = memo(() => {
	const [searchValue, setSearchValue] = useState('')
	const [userType, setUserType] = useState<string>('')
	const [debouncedSearch] = useDebounce(searchValue, 250)
	const [value, setValue] = useState('')

	const query: UserFilters = useMemo(() => {
		return {
			...(debouncedSearch ? { userName: debouncedSearch } : { pageSize: 10 }),
			...(userType ? { userType } : {})
		}
	}, [debouncedSearch, userType])

	const { data: users, isLoading, isFetching } = useGetAllUser(query)

	const options = useMemo(() => users?.data ?? [], [users])
	return (
		<div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-start md:max-w-lg">
			<div className="min-w-0 flex-1">
				<SearchInput
					id="user-search-form"
					search={searchValue}
					handleChange={setSearchValue}
					url={`/user-management/profile/${value}`}
					name="userSearch"
					onChangeValue={setValue}
					loading={isLoading || isFetching}
					options={options}
					value={value}
					displayAccessor="userName"
					title="Búsqueda por usuario"
					renderOption={UserRenderOption}
				/>
			</div>
			<select
				aria-label="Filtrar por tipo de cuenta"
				value={userType}
				onChange={event => {
					setUserType(event.target.value)
					setValue('')
				}}
				className="border-border bg-card text-foreground focus-visible:ring-azul-500 h-9 shrink-0 rounded-lg border px-2.5 text-xs font-medium shadow-xs focus-visible:ring-2 focus-visible:outline-none sm:w-36"
			>
				<option value="">Todos los tipos</option>
				<option value={UserTypeEnum.STAFF}>{USER_TYPE_LABELS[UserTypeEnum.STAFF]}</option>
				<option value={UserTypeEnum.PORTAL}>{USER_TYPE_LABELS[UserTypeEnum.PORTAL]}</option>
				<option value={UserTypeEnum.SYSTEM}>{USER_TYPE_LABELS[UserTypeEnum.SYSTEM]}</option>
			</select>
		</div>
	)
})

UserServiceSearch.displayName = 'UserServiceSearch'
