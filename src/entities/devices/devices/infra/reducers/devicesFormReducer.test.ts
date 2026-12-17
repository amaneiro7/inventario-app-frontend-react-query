import { describe, expect, it } from 'vitest'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { MainCategoryOptions } from '@/entities/mainCategory/domain/entity/MainCategoryOptions'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { devicesFormReducer, initialDeviceState } from './devicesFormReducer'

const DEVICE_ID = '11111111-1111-4111-8111-111111111111'
const PARENT_PC_ID = '22222222-2222-4222-8222-222222222222'
const PERIPHERAL_ID = '33333333-3333-4333-8333-333333333333'
const EMPLOYEE_ID = '44444444-4444-4444-8444-444444444444'
const LOCATION_ID = '55555555-5555-4555-8555-555555555555'

describe('devicesFormReducer', () => {
	it('habilita parentDeviceId para monitores en uso y peripheralIds para computadoras en uso en init', () => {
		const monitorState = devicesFormReducer(initialDeviceState, {
			type: 'init',
			payload: {
				formData: {
					...initialDeviceState.formData,
					id: DEVICE_ID,
					statusId: StatusOptions.INUSE,
					mainCategoryId: MainCategoryOptions.SCREENS,
					categoryId: CategoryOptions.MONITOR,
					brandId: 'b-1'
				}
			}
		})

		expect(monitorState.disabled.parentDeviceId).toBe(false)
		expect(monitorState.disabled.peripheralIds).toBe(true)
		expect(monitorState.required.ipAddress).toBe(true)

		const computerState = devicesFormReducer(initialDeviceState, {
			type: 'init',
			payload: {
				formData: {
					...initialDeviceState.formData,
					id: PARENT_PC_ID,
					statusId: StatusOptions.INUSE,
					mainCategoryId: MainCategoryOptions.COMPUTER,
					categoryId: CategoryOptions.COMPUTER,
					brandId: 'b-1'
				}
			}
		})

		expect(computerState.disabled.parentDeviceId).toBe(true)
		expect(computerState.disabled.peripheralIds).toBe(false)
	})

	it('limpia ubicación, empleado, relaciones y campos de red al pasar a INALMACEN o DESINCORPORADO', () => {
		const activeComputer = devicesFormReducer(initialDeviceState, {
			type: 'init',
			payload: {
				formData: {
					...initialDeviceState.formData,
					id: PARENT_PC_ID,
					statusId: StatusOptions.INUSE,
					mainCategoryId: MainCategoryOptions.COMPUTER,
					categoryId: CategoryOptions.COMPUTER,
					employeeId: EMPLOYEE_ID,
					locationId: LOCATION_ID,
					typeOfSiteId: TypeOfSiteOptions.AGENCY,
					computerName: 'BNC-PC01',
					ipAddress: '10.1.1.10',
					peripheralIds: [PERIPHERAL_ID]
				}
			}
		})

		const stored = devicesFormReducer(activeComputer, {
			type: 'statusId',
			payload: { value: StatusOptions.INALMACEN }
		})

		expect(stored.formData.locationId).toBe('')
		expect(stored.formData.employeeId).toBe('')
		expect(stored.formData.parentDeviceId).toBe('')
		expect(stored.formData.peripheralIds).toEqual([])
		expect(stored.formData.computerName).toBe('')
		expect(stored.formData.ipAddress).toBe('')
		expect(stored.disabled.employeeId).toBe(true)
		expect(stored.disabled.peripheralIds).toBe(true)
		expect(stored.disabled.stockNumber).toBe(false)

		const decommissioned = devicesFormReducer(activeComputer, {
			type: 'statusId',
			payload: { value: StatusOptions.DESINCORPORADO }
		})

		expect(decommissioned.formData.locationId).toBe('')
		expect(decommissioned.disabled.locationId).toBe(true)
		expect(decommissioned.required.locationId).toBe(false)
	})

	it('hereda employeeId, locationId y typeOfSiteId al vincular un parentDeviceId y actualiza peripheralIds', () => {
		const monitorState = devicesFormReducer(initialDeviceState, {
			type: 'init',
			payload: {
				formData: {
					...initialDeviceState.formData,
					id: DEVICE_ID,
					statusId: StatusOptions.INUSE,
					mainCategoryId: MainCategoryOptions.SCREENS,
					categoryId: CategoryOptions.MONITOR
				}
			}
		})

		const linked = devicesFormReducer(monitorState, {
			type: 'parentDeviceId',
			payload: {
				value: PARENT_PC_ID,
				parentDevice: {
					categoryId: CategoryOptions.COMPUTER,
					statusId: StatusOptions.INUSE,
					employeeId: EMPLOYEE_ID,
					locationId: LOCATION_ID,
					typeOfSiteId: TypeOfSiteOptions.ADMINISTRATIVE
				}
			}
		})

		expect(linked.formData.parentDeviceId).toBe(PARENT_PC_ID)
		expect(linked.formData.employeeId).toBe(EMPLOYEE_ID)
		expect(linked.formData.locationId).toBe(LOCATION_ID)
		expect(linked.formData.typeOfSiteId).toBe(TypeOfSiteOptions.ADMINISTRATIVE)
		expect(linked.errors.parentDeviceId).toBe('')

		const withPeripherals = devicesFormReducer(linked, {
			type: 'peripheralIds',
			payload: { value: [PERIPHERAL_ID] }
		})
		expect(withPeripherals.formData.peripheralIds).toEqual([PERIPHERAL_ID])
	})

	it('reporta error si se intenta vincular un equipo consigo mismo en parentDeviceId', () => {
		const monitorState = devicesFormReducer(initialDeviceState, {
			type: 'init',
			payload: {
				formData: {
					...initialDeviceState.formData,
					id: DEVICE_ID,
					statusId: StatusOptions.INUSE,
					mainCategoryId: MainCategoryOptions.SCREENS,
					categoryId: CategoryOptions.MONITOR
				}
			}
		})

		const selfLinked = devicesFormReducer(monitorState, {
			type: 'parentDeviceId',
			payload: {
				value: DEVICE_ID,
				parentDevice: {
					categoryId: CategoryOptions.COMPUTER,
					statusId: StatusOptions.INUSE,
					employeeId: EMPLOYEE_ID,
					locationId: LOCATION_ID
				}
			}
		})

		expect(selfLinked.errors.parentDeviceId).not.toBe('')
	})
})
