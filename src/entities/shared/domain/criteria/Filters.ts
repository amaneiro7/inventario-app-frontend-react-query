import { Filter, type FiltersPrimitives } from './Filter'

const RESERVED_FILTER_FIELDS = new Set([
	'query',
	'cleanFilters',
	'handleChange',
	'handleMultipleChange',
	'handlePageClick',
	'handlePageSize',
	'handleSort',
	'applySavedFilters'
])

function isValidFilterEntry({ field, value }: FiltersPrimitives): boolean {
	if (!field || RESERVED_FILTER_FIELDS.has(field)) return false
	if (value === undefined || value === null || value === '') return false
	if (typeof value === 'function' || typeof value === 'symbol') return false
	return true
}

export class Filters {
	constructor(public readonly value: Filter[]) {}

	// Esto es simplemente otra forma de instanciar nuestra clase
	// La usamos cuando queremos hacer logica extra en nuestra instanciación
	public static fromValues(filters: FiltersPrimitives[]): Filters {
		return new Filters(
			filters
				.filter(isValidFilterEntry)
				.map(({ field, operator, value }) => Filter.fromValues(field, operator, value))
		)
	}

	public static none(): Filters {
		return new Filters([])
	}

	isEmpty(): boolean {
		return this.value.length === 0
	}
}
