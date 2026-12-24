import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type HistoryId } from '../value-object/HistoryId'
import { type DeviceId } from '@/entities/devices/devices/domain/value-object/DeviceId'
import { type UserId } from '@/entities/user/domain/value-objects/UserId'
import { type EmployeeId } from '@/entities/employee/employee/domain/value-object/EmployeeId'
import { type HistoryActionTypes } from '../value-object/HistoryAction'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type LoginUserDto } from '@/entities/user/domain/dto/LoginUser.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'

export type HistoryEntityType =
	| 'DEVICE'
	| 'EMPLOYEE'
	| 'USER'
	| 'SOFTWARE'
	| 'SOFTWARE_LICENSE'
	| 'SOFTWARE_ASSIGNMENT'
	| 'SOFTWARE_PROFILE'
	| 'TODO'
	| 'MANUAL'
	| 'KNOWN_ERROR'
	| 'SHIPMENT'
	| 'ACCESS_POLICY'
	| 'PERMISSION_GROUP'
	| 'OPERATING_SYSTEM'
	| (string & {})

export interface HistoryTargetEntity {
	id: string
	entityType: HistoryEntityType
	label: string
	sublabel?: string | null
	exists: boolean
}

/**
 * Represents a change in a historical record, showing old and new values.
 */
interface Cambio {
	oldValue: unknown
	newValue: unknown
}

/**
 * Represents the core properties of a polymorphic History entity.
 */
export interface History {
	id: Primitives<HistoryId>
	entityType?: HistoryEntityType
	entityId?: string
	cambios?: Record<string, Cambio>
	deviceId: Primitives<DeviceId> | null
	userId: Primitives<UserId> | null
	employeeId: Primitives<EmployeeId> | null
	action: HistoryActionTypes
	oldData: Record<string, unknown>
	newData: Record<string, unknown>
	formattedDate?: string
	createdAt: string
	updatedAt: string
}

/**
 * Represents the Data Transfer Object (DTO) for a History entity,
 * including optional details of associated device, user, and employee.
 */
export type HistoryDto = History & {
	device: DeviceDto | null
	user: LoginUserDto | null
	employee: EmployeeDto | null
	targetEntity?: HistoryTargetEntity
}
