import { useMemo } from 'react'
import { Combobox } from '@/shared/ui/Input/Combobox'
import { PERMISSIONS, type Permission } from '@/shared/config/permissions'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { RoleOptions } from '@/entities/role/domain/entity/RoleOptions'
import { type HistoryEntityType } from '@/entities/history/domain/dto/History.dto'
import { HISTORY_ENTITY_TYPE_LABELS } from '@/entities/history/lib/historyEntityHelpers'

const ENTITY_TYPE_PERMISSIONS: ReadonlyArray<{
	id: Exclude<HistoryEntityType, string & {}> | string
	name: string
	permissions: readonly Permission[]
}> = [
	{
		id: 'DEVICE',
		name: HISTORY_ENTITY_TYPE_LABELS.DEVICE,
		permissions: [
			PERMISSIONS.DEVICES.READ_LIST,
			PERMISSIONS.DEVICES.READ,
			PERMISSIONS.DEVICES.READ_PING_STATUS,
			PERMISSIONS.DEVICES.READ_MONITORING_DASHBOARD,
			PERMISSIONS.DEVICES.READ_MONITORING_BY_STATE_DASHBOARD,
			PERMISSIONS.DEVICES.READ_MONITORING_BY_LOCATION_DASHBOARD
		]
	},
	{
		id: 'EMPLOYEE',
		name: HISTORY_ENTITY_TYPE_LABELS.EMPLOYEE,
		permissions: [PERMISSIONS.EMPLOYEES.READ_LIST, PERMISSIONS.EMPLOYEES.READ]
	},
	{
		id: 'USER',
		name: HISTORY_ENTITY_TYPE_LABELS.USER,
		permissions: [PERMISSIONS.USERS.READ_LIST, PERMISSIONS.USERS.READ]
	},
	{
		id: 'SOFTWARE',
		name: HISTORY_ENTITY_TYPE_LABELS.SOFTWARE,
		permissions: [PERMISSIONS.SOFTWARE.READ_LIST, PERMISSIONS.SOFTWARE.READ]
	},
	{
		id: 'SOFTWARE_LICENSE',
		name: HISTORY_ENTITY_TYPE_LABELS.SOFTWARE_LICENSE,
		permissions: [PERMISSIONS.SOFTWARE_LICENSES.READ_LIST, PERMISSIONS.SOFTWARE_LICENSES.READ]
	},
	{
		id: 'SOFTWARE_ASSIGNMENT',
		name: HISTORY_ENTITY_TYPE_LABELS.SOFTWARE_ASSIGNMENT,
		permissions: [
			PERMISSIONS.SOFTWARE_ASSIGNMENTS.READ_LIST,
			PERMISSIONS.SOFTWARE_ASSIGNMENTS.READ
		]
	},
	{
		id: 'SOFTWARE_PROFILE',
		name: HISTORY_ENTITY_TYPE_LABELS.SOFTWARE_PROFILE,
		permissions: [PERMISSIONS.SOFTWARE_PROFILES.READ_LIST, PERMISSIONS.SOFTWARE_PROFILES.READ]
	},
	{
		id: 'TODO',
		name: HISTORY_ENTITY_TYPE_LABELS.TODO,
		permissions: [PERMISSIONS.TODOS.READ_LIST, PERMISSIONS.TODOS.READ]
	},
	{
		id: 'MANUAL',
		name: HISTORY_ENTITY_TYPE_LABELS.MANUAL,
		permissions: [PERMISSIONS.MANUALS.READ_LIST, PERMISSIONS.MANUALS.READ]
	},
	{
		id: 'KNOWN_ERROR',
		name: HISTORY_ENTITY_TYPE_LABELS.KNOWN_ERROR,
		permissions: [PERMISSIONS.KNOWN_ERRORS.READ_LIST, PERMISSIONS.KNOWN_ERRORS.READ]
	},
	{
		id: 'SHIPMENT',
		name: HISTORY_ENTITY_TYPE_LABELS.SHIPMENT,
		permissions: [PERMISSIONS.SHIPMENTS.READ_LIST, PERMISSIONS.SHIPMENTS.READ]
	},
	{
		id: 'ACCESS_POLICY',
		name: HISTORY_ENTITY_TYPE_LABELS.ACCESS_POLICY,
		permissions: [PERMISSIONS.ACCESS_POLICIES.READ_LIST, PERMISSIONS.ACCESS_POLICIES.READ]
	},
	{
		id: 'PERMISSION_GROUP',
		name: HISTORY_ENTITY_TYPE_LABELS.PERMISSION_GROUP,
		permissions: [PERMISSIONS.PERMISSION_GROUPS.READ_LIST, PERMISSIONS.PERMISSION_GROUPS.READ]
	},
	{
		id: 'OPERATING_SYSTEM',
		name: HISTORY_ENTITY_TYPE_LABELS.OPERATING_SYSTEM,
		permissions: [PERMISSIONS.OPERATING_SYSTEM.READ_LIST, PERMISSIONS.OPERATING_SYSTEM.READ]
	}
]

/**
 * Devuelve las opciones de tipo de entidad permitidas para el usuario según sus permisos de lectura o rol Admin.
 */
export function getAllowedHistoryEntityTypeOptions({
	isAdmin,
	hasPermission
}: {
	isAdmin: boolean
	hasPermission: (permission?: Permission) => boolean
}): Array<{ id: string; name: string }> {
	const allowed = ENTITY_TYPE_PERMISSIONS.filter(
		entry => isAdmin || entry.permissions.some(permission => hasPermission(permission))
	)
		.map(({ id, name }) => ({ id, name }))
		.sort((a, b) => a.name.localeCompare(b.name))

	return [{ id: 'all', name: 'Todos' }, ...allowed]
}

interface HistoryEntityTypeComboboxProps {
	value?: string | null
	name: string
	handleChange: (name: string, value: string | number) => void
}

/**
 * Selector de tipo de entidad polimórfica para la pantalla de Historial,
 * filtrado automáticamente por los permisos de lectura del usuario autenticado.
 */
export function HistoryEntityTypeCombobox({
	value,
	name,
	handleChange
}: HistoryEntityTypeComboboxProps) {
	const { hasPermission } = usePermissionCheck()
	const userRoleId = useAuthStore(state => state.user?.roleId)
	const isAdmin = userRoleId === RoleOptions.ADMIN

	const options = useMemo(
		() => getAllowedHistoryEntityTypeOptions({ isAdmin, hasPermission }),
		[hasPermission, isAdmin]
	)

	return (
		<Combobox
			id="historyEntityType"
			label="Filtrar por tipo de entidad"
			value={value || 'all'}
			name={name}
			options={options}
			searchField={false}
			onChangeValue={(fieldName, selectedValue) => {
				const newValue = selectedValue === 'all' ? '' : selectedValue
				handleChange(fieldName, newValue)
			}}
		/>
	)
}
