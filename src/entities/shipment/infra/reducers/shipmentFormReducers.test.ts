import { describe, expect, it } from 'vitest'
import { StatusEnum } from '../../domain/value-object/ShipmentStatus'
import { initialShipmentState, shipmentFormReducer } from './shipmentFormReducers'

describe('shipmentFormReducer', () => {
	it('deshabilita campos en init cuando el envío está DELIVERED o CANCELLED', () => {
		const delivered = shipmentFormReducer(initialShipmentState, {
			type: 'init',
			payload: {
				formData: {
					...initialShipmentState.formData,
					status: StatusEnum.DELIVERED,
					deviceIds: ['dev-1']
				}
			}
		})

		expect(delivered.disabled.status).toBe(true)
		expect(delivered.disabled.origin).toBe(true)
		expect(delivered.disabled.destination).toBe(true)
		expect(delivered.disabled.observation).toBe(true)
		expect(delivered.required.observation).toBe(false)
	})

	it('asigna deliveryDate y marca receivedBy requerido al cambiar status a DELIVERED', () => {
		const next = shipmentFormReducer(initialShipmentState, {
			type: 'status',
			payload: { value: StatusEnum.DELIVERED }
		})

		expect(next.formData.deliveryDate).not.toBe('')
		expect(next.required.receivedBy).toBe(true)

		const backToPending = shipmentFormReducer(next, {
			type: 'status',
			payload: { value: StatusEnum.PENDING }
		})
		expect(backToPending.formData.deliveryDate).toBe('')
		expect(backToPending.required.receivedBy).toBe(false)
	})

	it('deduplica addDevice, agrega en lote con addDevices y actualiza required.observation con removeDevice', () => {
		const one = shipmentFormReducer(initialShipmentState, {
			type: 'addDevice',
			payload: { value: 'pc-1' }
		})
		expect(one.formData.deviceIds).toEqual(['pc-1'])
		expect(one.required.observation).toBe(false)

		// Duplicado con addDevice retorna el mismo estado
		const duplicate = shipmentFormReducer(one, {
			type: 'addDevice',
			payload: { value: 'pc-1' }
		})
		expect(duplicate).toBe(one)

		// Lote con addDevices agrega solo IDs nuevos
		const batched = shipmentFormReducer(one, {
			type: 'addDevices',
			payload: { value: ['pc-1', 'mon-1', 'kbd-1', 'mon-1'] }
		})
		expect(batched.formData.deviceIds).toEqual(['pc-1', 'mon-1', 'kbd-1'])

		// Remover todos vuelve a exigir observation
		let current = batched
		for (const id of ['pc-1', 'mon-1', 'kbd-1']) {
			current = shipmentFormReducer(current, { type: 'removeDevice', payload: { value: id } })
		}
		expect(current.formData.deviceIds).toEqual([])
		expect(current.required.observation).toBe(true)
	})
})
