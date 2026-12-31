export const COMPUTER_TABLE_COLUMNS = [
	{ id: 'employeeId', label: 'Usuario', alwaysVisible: true },
	{ id: 'locationId', label: 'Ubicación' },
	{ id: 'ipAddress', label: 'Dirección IP' },
	{ id: 'serial', label: 'Serial', alwaysVisible: true },
	{ id: 'categoryId', label: 'Categoría' },
	{ id: 'brandId', label: 'Marca' },
	{ id: 'modelId', label: 'Modelo' },
	{ id: 'computerName', label: 'Nombre de Equipo' },
	{ id: 'operatingSystemId', label: 'Sistema Operativo' },
	{ id: 'observation', label: 'Observaciones' }
] as const

export type ComputerTableColumnId = (typeof COMPUTER_TABLE_COLUMNS)[number]['id']

export const COMPUTER_TABLE_DEFAULT_WIDTHS: Record<ComputerTableColumnId, number> = {
	employeeId: 120,
	locationId: 210,
	ipAddress: 120,
	serial: 140,
	categoryId: 120,
	brandId: 112,
	modelId: 210,
	computerName: 140,
	operatingSystemId: 150,
	observation: 160
}

export const COMPUTER_TABLE_COLUMN_DEFS: ReadonlyArray<{
	id: ComputerTableColumnId
	header: string
	size: 'small' | 'medium' | 'xLarge'
	className?: string
}> = [
	{ id: 'employeeId', header: 'Usuario', size: 'small' },
	{
		id: 'locationId',
		header: 'Ubicación',
		size: 'xLarge',
		className: '@t-xl:table-cell hidden'
	},
	{ id: 'ipAddress', header: 'Dirección IP', size: 'small' },
	{
		id: 'serial',
		header: 'Serial',
		size: 'small',
		className: '@t-md:table-cell hidden'
	},
	{
		id: 'categoryId',
		header: 'Categoria',
		size: 'small',
		className: '@t-1xl:table-cell hidden'
	},
	{
		id: 'brandId',
		header: 'Marca',
		size: 'small',
		className: '@t-lg:table-cell hidden'
	},
	{
		id: 'modelId',
		header: 'Modelo',
		size: 'xLarge',
		className: '@t-sm:table-cell hidden'
	},
	{
		id: 'computerName',
		header: 'Nombre de Equipo',
		size: 'small',
		className: '@t-lg:table-cell hidden'
	},
	{
		id: 'operatingSystemId',
		header: 'Sistema Operativo',
		size: 'medium',
		className: '@t-2xl:table-cell hidden'
	},
	{
		id: 'observation',
		header: 'Observaciones',
		size: 'medium',
		className: '@t-3xl:table-cell hidden'
	}
]
