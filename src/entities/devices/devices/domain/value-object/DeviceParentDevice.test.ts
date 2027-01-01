import { describe, expect, it } from 'vitest'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { DeviceParentDevice } from './DeviceParentDevice'

const VALID_UUID_1 = '11111111-1111-4111-8111-111111111111'
const VALID_UUID_2 = '22222222-2222-4222-8222-222222222222'
const EMP_UUID_1 = '33333333-3333-4333-8333-333333333333'
const EMP_UUID_2 = '44444444-4444-4444-8444-444444444444'
const LOC_UUID_1 = '55555555-5555-4555-8555-555555555555'
const LOC_UUID_2 = '66666666-6666-4666-8666-666666666666'

describe('DeviceParentDevice', () => {
	describe('isPeripheralCategory', () => {
		it('retorna true para monitores, impresoras, impresoras financieras y partes', () => {
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.MONITOR)).toBe(true)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.LASERPRINTER)).toBe(true)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.INKPRINTER)).toBe(true)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.MFP)).toBe(true)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.FINANTIALPRINTER)).toBe(
				true
			)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.KEYBOARD)).toBe(true)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.MOUSE)).toBe(true)
		})

		it('retorna false para computadoras, discos duros o undefined', () => {
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.COMPUTER)).toBe(false)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.LAPTOP)).toBe(false)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.SERVER)).toBe(false)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.ALLINONE)).toBe(false)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.HARDDRIVE)).toBe(false)
			expect(DeviceParentDevice.isPeripheralCategory(undefined)).toBe(false)
		})
	})

	describe('isBlockedStatus', () => {
		it('retorna true para estados bloqueados y false para operativos', () => {
			expect(DeviceParentDevice.isBlockedStatus(StatusOptions.INALMACEN)).toBe(true)
			expect(DeviceParentDevice.isBlockedStatus(StatusOptions.PORDESINCORPORAR)).toBe(true)
			expect(DeviceParentDevice.isBlockedStatus(StatusOptions.DESINCORPORADO)).toBe(true)
			expect(DeviceParentDevice.isBlockedStatus(StatusOptions.INUSE)).toBe(false)
			expect(DeviceParentDevice.isBlockedStatus(undefined)).toBe(false)
		})
	})

	describe('isValid', () => {
		it('acepta null o string vacío (sin equipo padre)', () => {
			expect(DeviceParentDevice.isValid({ value: null })).toBe(true)
			expect(DeviceParentDevice.isValid({ value: '' })).toBe(true)
		})

		it('rechaza UUID inválido', () => {
			expect(DeviceParentDevice.isValid({ value: 'no-es-uuid' })).toBe(false)
			expect(DeviceParentDevice.invalidMessage()).toContain('no es válido')
		})

		it('rechaza auto-referencia (deviceId === value)', () => {
			expect(
				DeviceParentDevice.isValid({
					value: VALID_UUID_1,
					deviceId: VALID_UUID_1
				})
			).toBe(false)
			expect(DeviceParentDevice.invalidMessage()).toContain('sí mismo')
		})

		it('rechaza si el hijo es una computadora o una categoría no periférica', () => {
			expect(
				DeviceParentDevice.isValid({
					value: VALID_UUID_2,
					deviceId: VALID_UUID_1,
					categoryId: CategoryOptions.COMPUTER
				})
			).toBe(false)

			expect(
				DeviceParentDevice.isValid({
					value: VALID_UUID_2,
					deviceId: VALID_UUID_1,
					categoryId: CategoryOptions.HARDDRIVE
				})
			).toBe(false)
		})

		it('rechaza si el hijo o el padre tienen un estatus bloqueado', () => {
			expect(
				DeviceParentDevice.isValid({
					value: VALID_UUID_2,
					deviceId: VALID_UUID_1,
					categoryId: CategoryOptions.MONITOR,
					statusId: StatusOptions.INALMACEN
				})
			).toBe(false)

			expect(
				DeviceParentDevice.isValid({
					value: VALID_UUID_2,
					deviceId: VALID_UUID_1,
					categoryId: CategoryOptions.MONITOR,
					statusId: StatusOptions.INUSE,
					parentDevice: {
						categoryId: CategoryOptions.COMPUTER,
						statusId: StatusOptions.DESINCORPORADO
					}
				})
			).toBe(false)
		})

		it('rechaza si el empleado o la ubicación no coinciden con el equipo padre', () => {
			expect(
				DeviceParentDevice.isValid({
					value: VALID_UUID_2,
					deviceId: VALID_UUID_1,
					categoryId: CategoryOptions.MONITOR,
					statusId: StatusOptions.INUSE,
					employeeId: EMP_UUID_1,
					locationId: LOC_UUID_1,
					parentDevice: {
						categoryId: CategoryOptions.COMPUTER,
						statusId: StatusOptions.INUSE,
						employeeId: EMP_UUID_2,
						locationId: LOC_UUID_1
					}
				})
			).toBe(false)

			expect(
				DeviceParentDevice.isValid({
					value: VALID_UUID_2,
					deviceId: VALID_UUID_1,
					categoryId: CategoryOptions.MONITOR,
					statusId: StatusOptions.INUSE,
					employeeId: EMP_UUID_1,
					locationId: LOC_UUID_1,
					parentDevice: {
						categoryId: CategoryOptions.COMPUTER,
						statusId: StatusOptions.INUSE,
						employeeId: EMP_UUID_1,
						locationId: LOC_UUID_2
					}
				})
			).toBe(false)
		})

		it('acepta vinculación válida cuando categoría, estatus, empleado y ubicación coinciden', () => {
			expect(
				DeviceParentDevice.isValid({
					value: VALID_UUID_2,
					deviceId: VALID_UUID_1,
					categoryId: CategoryOptions.MONITOR,
					statusId: StatusOptions.INUSE,
					employeeId: EMP_UUID_1,
					locationId: LOC_UUID_1,
					parentDevice: {
						categoryId: CategoryOptions.COMPUTER,
						statusId: StatusOptions.INUSE,
						employeeId: EMP_UUID_1,
						locationId: LOC_UUID_1
					}
				})
			).toBe(true)
		})

		it('permite vincular Televisores (26) como periférico y bloquea UPS (27)', () => {
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.TELEVISORES)).toBe(true)
			expect(DeviceParentDevice.isPeripheralCategory(CategoryOptions.UPS)).toBe(false)
			expect(
				DeviceParentDevice.isValid({
					value: VALID_UUID_2,
					deviceId: VALID_UUID_1,
					categoryId: CategoryOptions.UPS,
					statusId: StatusOptions.INUSE
				})
			).toBe(false)
		})
	})
})
