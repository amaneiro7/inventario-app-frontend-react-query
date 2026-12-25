import { Criteria } from '@/entities/shared/domain/criteria/Criteria'
import { Operator } from '@/entities/shared/domain/criteria/FilterOperators'
import { OrderBy } from '@/entities/shared/domain/criteria/OrderBy'
import { OrderType } from '@/entities/shared/domain/criteria/OrderType'
import { type SearchByCriteriaQuery } from '@/entities/shared/domain/criteria/SearchByCriteriaQuery'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type LoginUserDto } from '../domain/dto/LoginUser.dto'
import { type UserTypeEnum } from '../domain/value-objects/UserType'

/**
 * Defines the structure for filtering and pagination parameters when searching for users.
 */
export interface UserFilters {
	id?: LoginUserDto['id']
	userName?: LoginUserDto['employee']['userName']
	name?: LoginUserDto['employee']['name']
	lastName?: LoginUserDto['employee']['lastName']
	email?: LoginUserDto['employee']['email']
	roleId?: LoginUserDto['roleId']
	userType?: UserTypeEnum | string
	pageNumber?: number
	pageSize?: number
	orderBy?: Primitives<OrderBy>
	orderType?: Primitives<OrderType>
}

/**
 * Creates a query string for searching users based on provided filters and pagination options.
 * It constructs a Criteria object and then builds a URL query string from it.
 *
 * @param filters - An object containing various filter criteria and pagination parameters.
 * @returns A Promise that resolves to the constructed query string.
 */
export async function createUserParams({
	pageNumber,
	pageSize,
	orderBy,
	orderType,
	...options
}: UserFilters): Promise<string> {
	const query: SearchByCriteriaQuery = {
		filters: [],
		pageSize,
		pageNumber,
		orderBy,
		orderType
	}

	Object.entries(options).forEach(([key, value]) => {
		const index = query.filters.findIndex(filter => filter.field === key)

		if (value === undefined || value === null || value === '') {
			if (index !== -1) {
				query.filters.splice(index, 1)
			}
		} else {
			const operator =
				key === 'name' || key === 'lastName' || key === 'email' || key === 'userName'
					? Operator.CONTAINS
					: Operator.EQUAL

			if (index !== -1) {
				query.filters[index].value = value
				query.filters[index].operator = operator
			} else {
				query.filters.push({
					field: key,
					operator,
					value
				})
			}
		}
	})

	const criteria = Criteria.fromValues(
		query.filters,
		query.orderBy,
		query.orderType,
		query.pageSize,
		query.pageNumber
	)
	const queryParams = criteria.buildQuery(criteria)

	return queryParams
}
