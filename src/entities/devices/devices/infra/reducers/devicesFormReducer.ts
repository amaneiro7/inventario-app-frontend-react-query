import { type ModelComputerDto } from '@/entities/model/models/domain/dto/ModelComputer.dto'
import { type DeviceDto } from '../../domain/dto/Device.dto'
import { type DeviceComputerDto } from '../../domain/dto/DeviceComputer.dto'
import { type DeviceHardDriveDto } from '../../domain/dto/DeviceHardDrive.dto'
import { type DevicePrinterDto } from '../../domain/dto/DevicePrinterParams'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { MemoryRam } from '../../domain/value-object/MemoryRam'
import { DeviceLocation } from '../../domain/value-object/DeviceLocation'
import { DeviceStockNumber } from '../../domain/value-object/DeviceStockNumber'
import { IPAddress } from '../../domain/value-object/IPAddress'
import { ComputerHDDCapacity } from '../../domain/value-object/ComputerHDDCapacity'
import { ComputerHDDType } from '../../domain/value-object/ComputerHDDType'
import { ComputerOs } from '../../domain/value-object/ComputerOS'
import { ComputerOsArq } from '../../domain/value-object/ComputerOSArq'
import { DeviceSerial } from '../../domain/value-object/DeviceSerial'
import { DeviceActivo } from '../../domain/value-object/DeviceActivo'
import { DeviceEmployee } from '../../domain/value-object/DeviceEmployee'
import { ComputerName } from '../../domain/value-object/ComputerName'
import { ComputerProcessor } from '../../domain/value-object/ComputerProcessor'
import { MACAddress } from '../../domain/value-object/MACAddress'
import { HardDriveHealth } from '../../domain/value-object/HardDriveHealth'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { MainCategoryOptions } from '@/entities/mainCategory/domain/entity/MainCategoryOptions'
import { IPAddressMFP } from '../../domain/value-object/IPAddressMFP'
import { ComputerOsFamily } from '../../domain/value-object/ComputerOsFamily'
import { DeviceComputer } from '../../domain/entity/DeviceComputer'
import {
	DeviceParentDevice,
	type ParentDeviceValidationContext
} from '../../domain/value-object/DeviceParentDevice'

export interface DefaultDevice {
	id?: DeviceDto['id']
	statusId: DeviceDto['statusId']
	mainCategoryId: DeviceDto['category']['mainCategoryId']
	categoryId: DeviceDto['categoryId']
	serial: DeviceDto['serial']
	activo: DeviceDto['activo']
	brandId: DeviceDto['brandId']
	modelId: DeviceDto['modelId']
	genericModel?: DeviceDto['model']['generic']
	employeeId: DeviceDto['employeeId']
	locationId: DeviceDto['locationId']
	parentDeviceId?: DeviceDto['parentDeviceId']
	peripheralIds?: DeviceDto['peripheralIds']
	typeOfSiteId: DeviceDto['location']['typeOfSiteId']
	observation: DeviceDto['observation']
	stockNumber: DeviceDto['stockNumber']
	computerName: DeviceComputerDto['computerName']
	processorId: DeviceComputerDto['processorId']
	memoryRamCapacity: DeviceComputerDto['memoryRamCapacity']
	hardDriveCapacityId?:
		DeviceComputerDto['hardDriveCapacityId'] | DeviceHardDriveDto['hardDriveCapacityId']
	hardDriveTypeId: DeviceComputerDto['hardDriveTypeId'] | DeviceHardDriveDto['hardDriveTypeId']
	operatingSystemArqId: DeviceComputerDto['operatingSystemArqId']
	operatingSystemId: DeviceComputerDto['operatingSystemId']
	operatingSystemFamilyId: DeviceComputerDto['operatingSystem']['operatingSystemFamilyId']
	ipAddress: DeviceComputerDto['ipAddress'] | DevicePrinterDto['ipAddress']
	macAddress: DeviceComputerDto['macAddress']
	health: DeviceHardDriveDto['health']
	memoryRam: DeviceComputerDto['memoryRam']
	memoryRamSlotQuantity?: ModelComputerDto['memoryRamSlotQuantity']
	memoryRamType: ModelComputerDto['memoryRamTypeId']
	history: DeviceDto['history']
	updatedAt?: DeviceDto['updatedAt']
	version?: DeviceDto['version']
}

export interface DevicesErrors extends Record<string, string> {
	statusId: string
	categoryId: string
	mainCategoryId: string
	brandId: string
	modelId: string
	serial: string
	activo: string
	employeeId: string
	locationId: string
	parentDeviceId: string
	stockNumber: string
	observation: string
	computerName: string
	processorId: string
	memoryRamCapacity: string
	memoryRam: string
	hardDriveCapacityId: string
	hardDriveTypeId: string
	operatingSystemArqId: string
	operatingSystemId: string
	operatingSystemFamilyId: string
	ipAddress: string
	macAddress: string
	health: string
}

export interface DevicesDisabled extends Record<string, boolean> {
	statusId: boolean
	mainCategoryId: boolean
	categoryId: boolean
	brandId: boolean
	modelId: boolean
	serial: boolean
	activo: boolean
	employeeId: boolean
	locationId: boolean
	parentDeviceId: boolean
	peripheralIds: boolean
	stockNumber: boolean
	observation: boolean
	computerName: boolean
	processorId: boolean
	memoryRamCapacity: boolean
	memoryRam: boolean
	hardDriveCapacityId: boolean
	hardDriveTypeId: boolean
	operatingSystemArqId: boolean
	operatingSystemFamilyId: boolean
	operatingSystemId: boolean
	ipAddress: boolean
	macAddress: boolean
	health: boolean
}

export interface DeviceRequired extends Record<string, boolean> {
	statusId: boolean
	mainCategoryId: boolean
	categoryId: boolean
	brandId: boolean
	modelId: boolean
	serial: boolean
	activo: boolean
	employeeId: boolean
	locationId: boolean
	parentDeviceId: boolean
	peripheralIds: boolean
	stockNumber: boolean
	observation: boolean
	computerName: boolean
	processorId: boolean
	memoryRamCapacity: boolean
	memoryRam: boolean
	hardDriveCapacityId: boolean
	hardDriveTypeId: boolean
	operatingSystemArqId: boolean
	operatingSystemFamilyId: boolean
	operatingSystemId: boolean
	ipAddress: boolean
	macAddress: boolean
	health: boolean
}

interface State {
	formData: DefaultDevice
	errors: DevicesErrors
	disabled: DevicesDisabled
	required: DeviceRequired
}

export const initialDeviceState: State = {
	formData: {
		id: undefined,
		serial: '',
		activo: '',
		statusId: '',
		modelId: '',
		mainCategoryId: '',
		categoryId: '',
		brandId: '',
		employeeId: '',
		locationId: '',
		parentDeviceId: '',
		peripheralIds: [],
		typeOfSiteId: '',
		observation: '',
		stockNumber: '',
		computerName: '',
		processorId: '',
		memoryRamCapacity: 0,
		hardDriveCapacityId: '',
		hardDriveTypeId: '',
		operatingSystemArqId: '',
		operatingSystemFamilyId: '',
		operatingSystemId: '',
		macAddress: '',
		ipAddress: '',
		health: 100,
		updatedAt: undefined,
		version: undefined,
		memoryRamSlotQuantity: undefined,
		memoryRamType: '',
		memoryRam: [],
		history: []
	},
	errors: {
		statusId: '',
		mainCategoryId: '',
		categoryId: '',
		brandId: '',
		modelId: '',
		serial: '',
		activo: '',
		employeeId: '',
		locationId: '',
		parentDeviceId: '',
		stockNumber: '',
		observation: '',
		computerName: '',
		processorId: '',
		memoryRamCapacity: '',
		memoryRam: '',
		hardDriveCapacityId: '',
		hardDriveTypeId: '',
		operatingSystemArqId: '',
		operatingSystemFamilyId: '',
		operatingSystemId: '',
		ipAddress: '',
		macAddress: '',
		health: ''
	},
	disabled: {
		statusId: false,
		mainCategoryId: false,
		categoryId: false,
		brandId: true,
		modelId: true,
		serial: false,
		activo: false,
		employeeId: true,
		locationId: true,
		parentDeviceId: true,
		peripheralIds: true,
		stockNumber: true,
		observation: false,
		computerName: true,
		processorId: false,
		memoryRamCapacity: false,
		memoryRam: false,
		hardDriveCapacityId: false,
		hardDriveTypeId: false,
		operatingSystemArqId: false,
		operatingSystemFamilyId: false,
		operatingSystemId: false,
		ipAddress: false,
		macAddress: false,
		health: false
	},
	required: {
		statusId: true,
		mainCategoryId: true,
		categoryId: true,
		brandId: true,
		modelId: true,
		serial: true,
		activo: false,
		employeeId: false,
		locationId: false,
		parentDeviceId: false,
		peripheralIds: false,
		stockNumber: false,
		observation: false,
		computerName: false,
		processorId: false,
		memoryRamCapacity: false,
		memoryRam: false,
		hardDriveCapacityId: false,
		hardDriveTypeId: false,
		operatingSystemArqId: false,
		operatingSystemFamilyId: false,
		operatingSystemId: false,
		ipAddress: false,
		macAddress: false,
		health: true
	}
}

export type Action =
	| { type: 'init'; payload: { formData: DefaultDevice } }
	| { type: 'reset'; payload: { formData: DefaultDevice } }
	| { type: 'statusId'; payload: { value: string } }
	| { type: 'mainCategoryId'; payload: { value: string } }
	| { type: 'categoryId'; payload: { value: string } }
	| { type: 'brandId'; payload: { value: string } }
	| {
			type: 'modelId'
			payload: {
				value: string
				memoryRamSlotQuantity?: number
				memoryRamType?: string
				generic?: boolean
			}
	  }
	| { type: 'serial'; payload: { value: string } }
	| { type: 'activo'; payload: { value: string } }
	| { type: 'employeeId'; payload: { value: string } }
	| {
			type: 'parentDeviceId'
			payload: {
				value: string
				parentDevice?: (ParentDeviceValidationContext & { typeOfSiteId?: string }) | null
			}
	  }
	| { type: 'peripheralIds'; payload: { value: string[] } }
	| {
			type: 'locationId'
			payload: { value: string; typeOfSiteId?: string; ipAddress?: string | null }
	  }
	| { type: 'stockNumber'; payload: { value: string } }
	| { type: 'observation'; payload: { value: string } }
	| { type: 'computerName'; payload: { value: string } }
	| { type: 'processorId'; payload: { value: string } }
	| { type: 'memoryRam'; payload: { value: string; index: number } }
	| { type: 'hardDriveCapacityId'; payload: { value: string } }
	| { type: 'hardDriveTypeId'; payload: { value: string } }
	| { type: 'operatingSystemArqId'; payload: { value: string } }
	| { type: 'operatingSystemFamilyId'; payload: { value: string } }
	| { type: 'operatingSystemId'; payload: { value: string } }
	| { type: 'ipAddress'; payload: { value: string } }
	| { type: 'macAddress'; payload: { value: string } }
	| { type: 'health'; payload: { value: number } }

const isEmployeeFieldDisabled = (statusId?: DefaultDevice['statusId']): boolean => {
	return (
		!statusId ||
		statusId === StatusOptions.INALMACEN ||
		statusId === StatusOptions.PORDESINCORPORAR ||
		statusId === StatusOptions.DESINCORPORADO ||
		statusId === StatusOptions.JORNADA ||
		statusId === StatusOptions.DISPONIBLE
	)
}

const isLocationFieldDisabled = (statusId?: DefaultDevice['statusId']): boolean => {
	return !statusId || statusId === StatusOptions.DESINCORPORADO
}

const isParentDeviceDisabled = ({
	categoryId,
	statusId
}: {
	categoryId?: DefaultDevice['categoryId']
	statusId?: DefaultDevice['statusId']
}): boolean => {
	const isInactiveStatus = !statusId || DeviceParentDevice.isBlockedStatus(statusId)

	return isInactiveStatus || !DeviceParentDevice.isPeripheralCategory(categoryId)
}

const isPeripheralsDisabled = ({
	categoryId,
	statusId
}: {
	categoryId?: DefaultDevice['categoryId']
	statusId?: DefaultDevice['statusId']
}): boolean => {
	const isInactiveStatus = !statusId || DeviceParentDevice.isBlockedStatus(statusId)

	return (
		isInactiveStatus ||
		!categoryId ||
		!DeviceComputer.isComputerCategory(
			categoryId as (typeof CategoryOptions)[keyof typeof CategoryOptions]
		)
	)
}

export const devicesFormReducer = (state: State, action: Action): State => {
	switch (action.type) {
		case 'init':
		case 'reset': {
			const status = action.payload.formData.statusId
			const hasOsFamily = !!action.payload.formData.operatingSystemFamilyId
			const hasOs = !!action.payload.formData.operatingSystemId
			return {
				...state,
				formData: {
					...action.payload.formData
				},
				errors: {
					...initialDeviceState.errors
				},
				required: {
					...state.required,
					serial: !action.payload.formData.genericModel,
					employeeId:
						status === StatusOptions.PRESTAMO ||
						status === StatusOptions.CONTINGENCIA ||
						status === StatusOptions.GUARDIA,
					locationId: status !== StatusOptions.DESINCORPORADO,
					computerName: !(
						status === StatusOptions.INALMACEN ||
						status === StatusOptions.PORDESINCORPORAR ||
						status === StatusOptions.DESINCORPORADO
					),
					ipAddress: status === StatusOptions.INUSE,
					memoryRamCapacity:
						status === StatusOptions.INUSE ||
						status === StatusOptions.PRESTAMO ||
						status === StatusOptions.CONTINGENCIA ||
						status === StatusOptions.GUARDIA,
					processorId:
						status === StatusOptions.INUSE ||
						status === StatusOptions.INALMACEN ||
						status === StatusOptions.PRESTAMO ||
						status === StatusOptions.GUARDIA ||
						status === StatusOptions.CONTINGENCIA,
					hardDriveCapacityId:
						status === StatusOptions.INUSE ||
						status === StatusOptions.PRESTAMO ||
						status === StatusOptions.CONTINGENCIA ||
						status === StatusOptions.GUARDIA,
					hardDriveTypeId: !!action.payload.formData.hardDriveCapacityId,
					operatingSystemFamilyId:
						status === StatusOptions.INUSE ||
						status === StatusOptions.PRESTAMO ||
						status === StatusOptions.CONTINGENCIA ||
						status === StatusOptions.GUARDIA,
					operatingSystemId: hasOsFamily,
					operatingSystemArqId: hasOs
				},
				disabled: {
					...state.disabled,
					categoryId: !action.payload.formData.mainCategoryId,
					brandId: !action.payload.formData.categoryId,
					modelId: !action.payload.formData.brandId,
					locationId: isLocationFieldDisabled(status),
					stockNumber:
						!status ||
						!(
							status === StatusOptions.INALMACEN ||
							status === StatusOptions.PORDESINCORPORAR
						),
					employeeId: isEmployeeFieldDisabled(status),
					parentDeviceId: isParentDeviceDisabled({
						categoryId: action.payload.formData.categoryId,
						statusId: status
					}),
					peripheralIds: isPeripheralsDisabled({
						categoryId: action.payload.formData.categoryId,
						statusId: status
					}),

					computerName:
						status === StatusOptions.INALMACEN ||
						status === StatusOptions.PORDESINCORPORAR ||
						status === StatusOptions.DESINCORPORADO,
					ipAddress:
						status === StatusOptions.INALMACEN ||
						status === StatusOptions.PORDESINCORPORAR ||
						status === StatusOptions.DESINCORPORADO,
					hardDriveTypeId: !action.payload.formData.hardDriveCapacityId,
					operatingSystemFamilyId:
						status === StatusOptions.INALMACEN ||
						status === StatusOptions.PORDESINCORPORAR ||
						status === StatusOptions.DESINCORPORADO ||
						!action.payload.formData.hardDriveCapacityId,
					operatingSystemId:
						status === StatusOptions.INALMACEN ||
						status === StatusOptions.PORDESINCORPORAR ||
						status === StatusOptions.DESINCORPORADO ||
						!action.payload.formData.operatingSystemFamilyId,
					operatingSystemArqId: !action.payload.formData.operatingSystemId
				}
			}
		}
		case 'statusId': {
			const newStatusId = action.payload.value
			const oldStatusId = state.formData.statusId

			const isNewInactive = newStatusId === StatusOptions.DESINCORPORADO
			const isNewInStorage = newStatusId === StatusOptions.INALMACEN
			const isOldInStorage = oldStatusId === StatusOptions.INALMACEN
			const isInactive =
				newStatusId === StatusOptions.INALMACEN ||
				newStatusId === StatusOptions.PORDESINCORPORAR ||
				newStatusId === StatusOptions.DESINCORPORADO

			const parentDeviceId = isInactive ? '' : (state.formData.parentDeviceId ?? '')
			const peripheralIds = isInactive ? [] : (state.formData.peripheralIds ?? [])

			// Lógica de limpieza de Ubicación basada en transiciones
			let locationId = state.formData.locationId

			if (!parentDeviceId) {
				if (isNewInactive || isNewInStorage) {
					// Si pasa a Desincorporado o a Almacén, se limpia la ubicación previa
					locationId = ''
				} else if (isOldInStorage && !isNewInactive) {
					// Si venía de Almacén y cambia a cualquier estado operativo, se limpia
					// porque la ubicación de almacén no es válida en agencias/sedes
					locationId = ''
				}
			}
			// Si la transición es entre estados operativos o tiene parentDevice, conserva locationId

			// Lógica de Tipo de Sitio / Validación
			const typeOfSiteId = locationId ? state.formData.typeOfSiteId : ''

			const employeeId = parentDeviceId
				? state.formData.employeeId
				: isInactive ||
					  newStatusId === StatusOptions.JORNADA ||
					  newStatusId === StatusOptions.DISPONIBLE
					? ''
					: state.formData.employeeId

			const computerName = isInactive ? '' : state.formData.computerName
			const operatingSystemFamilyId = isInactive ? '' : state.formData.operatingSystemFamilyId
			const operatingSystemId = isInactive ? '' : state.formData.operatingSystemId
			const operatingSystemArqId = isInactive ? '' : state.formData.operatingSystemArqId
			const ipAddress =
				isInactive || newStatusId === StatusOptions.JORNADA ? '' : state.formData.ipAddress
			const stockNumber = ''

			const additionalErrors = updateAddionalErrors({
				state,
				categoryId: state.formData.categoryId,
				mainCategoryId: state.formData.mainCategoryId,
				computerName,
				operatingSystemFamilyId,
				operatingSystemId,
				operatingSystemArqId,
				ipAddress,
				statusId: newStatusId
			})

			return {
				...state,
				formData: {
					...state.formData,
					statusId: newStatusId,
					employeeId,
					locationId,
					parentDeviceId,
					peripheralIds,
					typeOfSiteId,
					computerName,
					operatingSystemFamilyId,
					operatingSystemId,
					operatingSystemArqId,
					ipAddress,
					stockNumber
				},
				disabled: {
					...state.disabled,
					locationId: isLocationFieldDisabled(newStatusId),
					stockNumber:
						!newStatusId ||
						!(
							newStatusId === StatusOptions.INALMACEN ||
							newStatusId === StatusOptions.PORDESINCORPORAR
						),
					employeeId: isEmployeeFieldDisabled(newStatusId),
					parentDeviceId: isParentDeviceDisabled({
						categoryId: state.formData.categoryId,
						statusId: newStatusId
					}),
					peripheralIds: isPeripheralsDisabled({
						categoryId: state.formData.categoryId,
						statusId: newStatusId
					}),

					computerName: isInactive,
					ipAddress: isInactive || newStatusId === StatusOptions.JORNADA,
					operatingSystemFamilyId: isInactive || !state.formData.hardDriveCapacityId,
					operatingSystemId: isInactive || !operatingSystemFamilyId,
					operatingSystemArqId: isInactive || !operatingSystemId
				},
				required: {
					...state.required,
					employeeId:
						newStatusId === StatusOptions.PRESTAMO ||
						newStatusId === StatusOptions.CONTINGENCIA ||
						newStatusId === StatusOptions.GUARDIA,
					locationId: !isNewInactive,
					computerName: !isInactive,
					ipAddress: newStatusId === StatusOptions.INUSE,
					memoryRamCapacity:
						newStatusId === StatusOptions.INUSE ||
						newStatusId === StatusOptions.PRESTAMO ||
						newStatusId === StatusOptions.CONTINGENCIA ||
						newStatusId === StatusOptions.JORNADA ||
						newStatusId === StatusOptions.GUARDIA,
					processorId:
						newStatusId === StatusOptions.INUSE ||
						newStatusId === StatusOptions.INALMACEN ||
						newStatusId === StatusOptions.PRESTAMO ||
						newStatusId === StatusOptions.JORNADA ||
						newStatusId === StatusOptions.GUARDIA ||
						newStatusId === StatusOptions.CONTINGENCIA,
					hardDriveCapacityId:
						newStatusId === StatusOptions.INUSE ||
						newStatusId === StatusOptions.PRESTAMO ||
						newStatusId === StatusOptions.JORNADA ||
						newStatusId === StatusOptions.CONTINGENCIA ||
						newStatusId === StatusOptions.GUARDIA,
					operatingSystemFamilyId:
						newStatusId === StatusOptions.INUSE ||
						newStatusId === StatusOptions.PRESTAMO ||
						newStatusId === StatusOptions.JORNADA ||
						newStatusId === StatusOptions.CONTINGENCIA ||
						newStatusId === StatusOptions.GUARDIA,
					operatingSystemId: Boolean(operatingSystemFamilyId),
					operatingSystemArqId: Boolean(operatingSystemId)
				},
				errors: {
					...state.errors,
					...additionalErrors,
					locationId: DeviceLocation.isValid({
						typeOfSite: typeOfSiteId,
						status: newStatusId
					})
						? ''
						: DeviceLocation.invalidMessage(),
					employeeId: DeviceEmployee.isValid({
						value: employeeId,
						status: newStatusId
					})
						? ''
						: DeviceEmployee.invalidMessage(),
					parentDeviceId: DeviceParentDevice.isValid({
						value: parentDeviceId || null,
						deviceId: state.formData.id,
						categoryId: state.formData.categoryId,
						statusId: newStatusId
					})
						? ''
						: DeviceParentDevice.invalidMessage(),
					stockNumber: DeviceStockNumber.isValid({
						value: stockNumber,
						status: newStatusId
					})
						? ''
						: DeviceStockNumber.invalidMessage()
				}
			}
		}

		case 'categoryId': {
			const categoryId = action.payload.value
			const parentDeviceId = DeviceParentDevice.isPeripheralCategory(categoryId)
				? (state.formData.parentDeviceId ?? '')
				: ''
			const peripheralIds = DeviceComputer.isComputerCategory(
				categoryId as (typeof CategoryOptions)[keyof typeof CategoryOptions]
			)
				? (state.formData.peripheralIds ?? [])
				: []
			const additionalErrors = updateAddionalErrors({
				state,
				categoryId,
				mainCategoryId: state.formData.mainCategoryId,
				computerName: state.formData.computerName,
				operatingSystemFamilyId: state.formData.operatingSystemFamilyId,
				operatingSystemId: state.formData.operatingSystemId,
				operatingSystemArqId: state.formData.operatingSystemArqId,
				ipAddress: state.formData.ipAddress,
				statusId: state.formData.statusId
			})
			return {
				...state,
				formData: {
					...state.formData,
					categoryId,
					parentDeviceId,
					peripheralIds,
					brandId: '',
					modelId: '',
					computerName: '',
					processorId: '',
					memoryRamSlotQuantity: undefined,
					memoryRamType: '',
					memoryRamCapacity: 0,
					memoryRam: [],
					hardDriveCapacityId: '',
					hardDriveTypeId: '',
					operatingSystemArqId: '',
					operatingSystemFamilyId: '',
					operatingSystemId: '',
					ipAddress: '',
					macAddress: '',
					health: 100
				},
				disabled: {
					...state.disabled,
					brandId: !categoryId,
					employeeId: isEmployeeFieldDisabled(state.formData.statusId),
					locationId: isLocationFieldDisabled(state.formData.statusId),
					parentDeviceId: isParentDeviceDisabled({
						categoryId,
						statusId: state.formData.statusId
					}),
					peripheralIds: isPeripheralsDisabled({
						categoryId,
						statusId: state.formData.statusId
					})
				},
				errors: {
					...state.errors,
					...additionalErrors,
					parentDeviceId: DeviceParentDevice.isValid({
						value: parentDeviceId || null,
						deviceId: state.formData.id,
						categoryId,
						statusId: state.formData.statusId
					})
						? ''
						: DeviceParentDevice.invalidMessage()
				}
			}
		}
		case 'mainCategoryId': {
			const mainCategoryId = action.payload.value
			const additionalErrors = updateAddionalErrors({
				state,
				mainCategoryId,
				categoryId: state.formData.categoryId,
				computerName: state.formData.computerName,
				operatingSystemFamilyId: state.formData.operatingSystemFamilyId,
				operatingSystemId: state.formData.operatingSystemId,
				operatingSystemArqId: state.formData.operatingSystemArqId,
				ipAddress: state.formData.ipAddress,
				statusId: state.formData.statusId
			})
			return {
				...state,
				formData: {
					...state.formData,
					mainCategoryId,
					categoryId: '',
					parentDeviceId: '',
					peripheralIds: [],
					brandId: '',
					modelId: '',
					computerName: '',
					processorId: '',
					memoryRamSlotQuantity: undefined,
					memoryRamType: '',
					memoryRamCapacity: 0,
					memoryRam: [],
					hardDriveCapacityId: '',
					hardDriveTypeId: '',
					operatingSystemArqId: '',
					operatingSystemId: '',
					ipAddress: '',
					macAddress: '',
					health: 100
				},
				disabled: {
					...state.disabled,
					categoryId: !mainCategoryId,
					employeeId: isEmployeeFieldDisabled(state.formData.statusId),
					locationId: isLocationFieldDisabled(state.formData.statusId),
					parentDeviceId: true,
					peripheralIds: true
				},
				errors: {
					...state.errors,
					...additionalErrors,
					parentDeviceId: ''
				}
			}
		}
		case 'brandId': {
			const brandId = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					brandId,
					modelId: '',
					memoryRamSlotQuantity: undefined,
					memoryRamType: '',
					memoryRamCapacity: 0,
					memoryRam: []
				},
				disabled: {
					...state.disabled,
					modelId: !brandId
				}
			}
		}
		case 'modelId': {
			const { value: modelId, memoryRamSlotQuantity, memoryRamType, generic } = action.payload
			const memoryRam =
				state.formData.memoryRam?.length === memoryRamSlotQuantity
					? state.formData.memoryRam
					: new Array(memoryRamSlotQuantity).fill(0)
			const memoryRamCapacity = MemoryRam.totalAmount(memoryRam)

			return {
				...state,
				formData: {
					...state.formData,
					modelId,
					memoryRamSlotQuantity,
					memoryRamType: memoryRamType ?? '',
					memoryRam,
					memoryRamCapacity,
					genericModel: generic
				},
				required: {
					...state.required,
					serial: !generic
				}
			}
		}
		case 'memoryRam': {
			const { value, index } = action.payload
			const memoryRam = [...state.formData.memoryRam]
			const parsedValue = parseFloat(value)
			memoryRam[index] = isNaN(parsedValue) ? 0 : parsedValue
			return {
				...state,
				formData: {
					...state.formData,
					memoryRam,
					memoryRamCapacity: MemoryRam.totalAmount(memoryRam)
				},
				errors: {
					...state.errors,
					memoryRamCapacity: MemoryRam.isValid({
						value: memoryRam,
						status: state.formData.statusId
					})
						? ''
						: MemoryRam.invalidMessage()
				}
			}
		}
		case 'locationId': {
			if (state.formData.parentDeviceId) {
				return state
			}
			const { value: locationId, typeOfSiteId, ipAddress } = action.payload
			const isComputer = state.formData.mainCategoryId === MainCategoryOptions.COMPUTER
			const isMFP = state.formData.categoryId === CategoryOptions.MFP
			const newIpAddress = ipAddress ? ipAddress.split('.').slice(0, -1).join('.') + '.' : ''
			const oldIpAddress = state.formData.ipAddress
				? state.formData.ipAddress.split('.').slice(0, -1).join('.') + '.'
				: ''
			const ipAddressValue =
				newIpAddress === oldIpAddress ? state.formData.ipAddress : newIpAddress
			return {
				...state,
				formData: {
					...state.formData,
					locationId,
					typeOfSiteId: typeOfSiteId ?? '',
					stockNumber: '',
					ipAddress: ipAddressValue
				},
				errors: {
					...state.errors,
					locationId: DeviceLocation.isValid({
						typeOfSite: typeOfSiteId,
						status: state.formData.statusId
					})
						? ''
						: DeviceLocation.invalidMessage(),
					ipAddress:
						isComputer &&
						!IPAddress.isValid({
							value: ipAddressValue,
							status: state.formData.statusId
						})
							? IPAddress.invalidMessage()
							: isMFP && !IPAddressMFP.isValid(ipAddressValue)
								? IPAddressMFP.invalidMessage()
								: ''
				}
			}
		}
		case 'hardDriveCapacityId': {
			const hardDriveCapacityId = action.payload.value
			const hasHDD = Boolean(hardDriveCapacityId)
			return {
				...state,
				formData: {
					...state.formData,
					hardDriveCapacityId,
					hardDriveTypeId: !hasHDD ? '' : state.formData.hardDriveTypeId,
					operatingSystemFamilyId: !hasHDD ? '' : state.formData.operatingSystemFamilyId,
					operatingSystemId: !hasHDD ? '' : state.formData.operatingSystemId,
					operatingSystemArqId: !hasHDD ? '' : state.formData.operatingSystemArqId
				},
				required: {
					...state.required,
					hardDriveTypeId: hasHDD
				},
				disabled: {
					...state.disabled,
					hardDriveTypeId: !hasHDD,
					operatingSystemFamilyId:
						state.formData.statusId === StatusOptions.INALMACEN ||
						state.formData.statusId === StatusOptions.PORDESINCORPORAR ||
						state.formData.statusId === StatusOptions.DESINCORPORADO ||
						!hasHDD,
					operatingSystemId: !hasHDD || !state.formData.operatingSystemFamilyId,
					operatingSystemArqId: !hasHDD || !state.formData.operatingSystemId
				},
				errors: {
					...state.errors,
					hardDriveCapacityId: ComputerHDDCapacity.isValid({
						value: hardDriveCapacityId,
						status: state.formData.statusId
					})
						? ''
						: ComputerHDDCapacity.invalidMessage(),
					hardDriveTypeId: ComputerHDDType.isValid({
						value: !hasHDD ? '' : state.formData.hardDriveTypeId,
						hardDriveCapacity: hardDriveCapacityId
					})
						? ''
						: ComputerHDDType.invalidMessage(),
					operatingSystemFamilyId: ComputerOsFamily.isValid({
						value: !hasHDD ? '' : state.formData.operatingSystemFamilyId,
						status: state.formData.statusId,
						hardDriveCapacity: hardDriveCapacityId
					})
						? ''
						: ComputerOsFamily.invalidMessage(),
					operatingSystemId: ComputerOs.isValid({
						value: !hasHDD ? '' : state.formData.operatingSystemId,
						operatingSystemFamilyId: state.formData.operatingSystemFamilyId
					})
						? ''
						: ComputerOs.invalidMessage(),
					operatingSystemArqId: ComputerOsArq.isValid({
						value: !hasHDD ? '' : state.formData.operatingSystemArqId,
						operatingSystem: !hasHDD ? '' : state.formData.operatingSystemId
					})
						? ''
						: ComputerOsArq.invalidMessage()
				}
			}
		}
		case 'operatingSystemFamilyId': {
			const operatingSystemFamilyId = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					operatingSystemFamilyId,
					operatingSystemId: '',
					operatingSystemArqId: ''
				},
				disabled: {
					...state.disabled,
					operatingSystemId: !operatingSystemFamilyId,
					operatingSystemArqId: !operatingSystemFamilyId
				},
				required: {
					...state.required,
					operatingSystemId: Boolean(operatingSystemFamilyId),
					operatingSystemArqId: Boolean(operatingSystemFamilyId)
				},
				errors: {
					...state.errors,
					operatingSystemFamilyId: ComputerOsFamily.isValid({
						value: operatingSystemFamilyId,
						status: state.formData.statusId,
						hardDriveCapacity: state.formData.hardDriveCapacityId
					})
						? ''
						: ComputerOs.invalidMessage(),
					operatingSystemId: '',
					operatingSystemArqId: ''
				}
			}
		}
		case 'operatingSystemId': {
			const operatingSystemId = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					operatingSystemId,
					operatingSystemArqId: !operatingSystemId
						? ''
						: state.formData.operatingSystemArqId
				},
				disabled: {
					...state.disabled,
					operatingSystemArqId: !operatingSystemId
				},
				required: {
					...state.required,
					operatingSystemArqId: Boolean(operatingSystemId)
				},
				errors: {
					...state.errors,
					operatingSystemId: ComputerOs.isValid({
						value: operatingSystemId,
						operatingSystemFamilyId: state.formData.operatingSystemFamilyId
					})
						? ''
						: ComputerOs.invalidMessage(),
					operatingSystemArqId: ComputerOsArq.isValid({
						value: !operatingSystemId ? '' : state.formData.operatingSystemArqId,
						operatingSystem: operatingSystemId
					})
						? ''
						: ComputerOsArq.invalidMessage()
				}
			}
		}
		case 'operatingSystemArqId': {
			const operatingSystemArqId = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					operatingSystemArqId
				},
				errors: {
					...state.errors,
					operatingSystemArqId: ComputerOsArq.isValid({
						value: operatingSystemArqId,
						operatingSystem: state.formData.operatingSystemId
					})
						? ''
						: ComputerOsArq.invalidMessage()
				}
			}
		}
		case 'serial': {
			const serial = action.payload.value.trim().toUpperCase()

			return {
				...state,
				formData: {
					...state.formData,
					serial
				},
				errors: {
					...state.errors,
					serial: DeviceSerial.isValid({
						serial,
						genericModel: state.formData.genericModel
					})
						? ''
						: DeviceSerial.invalidMessage()
				}
			}
		}
		case 'activo': {
			const activo = action.payload.value.trim().toUpperCase()

			return {
				...state,
				formData: {
					...state.formData,
					activo
				},
				errors: {
					...state.errors,
					activo: DeviceActivo.isValid({ value: activo })
						? ''
						: DeviceActivo.invalidMessage()
				}
			}
		}
		case 'employeeId': {
			if (state.formData.parentDeviceId) {
				return state
			}
			const employeeId = action.payload.value

			return {
				...state,
				formData: {
					...state.formData,
					employeeId
				},
				errors: {
					...state.errors,
					employeeId: DeviceEmployee.isValid({
						value: employeeId,
						status: state.formData.statusId
					})
						? ''
						: DeviceEmployee.invalidMessage()
				}
			}
		}
		case 'parentDeviceId': {
			const { value: parentDeviceId, parentDevice } = action.payload
			const nextEmployeeId =
				parentDevice && parentDevice.employeeId !== undefined
					? (parentDevice.employeeId ?? '')
					: state.formData.employeeId
			const nextLocationId =
				parentDevice && parentDevice.locationId !== undefined
					? (parentDevice.locationId ?? '')
					: state.formData.locationId
			const nextTypeOfSiteId =
				parentDevice && parentDevice.locationId !== undefined
					? parentDevice.locationId
						? (parentDevice.typeOfSiteId ?? state.formData.typeOfSiteId)
						: ''
					: state.formData.typeOfSiteId

			return {
				...state,
				formData: {
					...state.formData,
					parentDeviceId,
					employeeId: nextEmployeeId,
					locationId: nextLocationId,
					typeOfSiteId: nextTypeOfSiteId
				},
				errors: {
					...state.errors,
					employeeId: DeviceEmployee.isValid({
						value: nextEmployeeId,
						status: state.formData.statusId
					})
						? ''
						: DeviceEmployee.invalidMessage(),
					locationId: DeviceLocation.isValid({
						typeOfSite: nextTypeOfSiteId,
						status: state.formData.statusId
					})
						? ''
						: DeviceLocation.invalidMessage(),
					parentDeviceId: DeviceParentDevice.isValid({
						value: parentDeviceId || null,
						deviceId: state.formData.id,
						categoryId: state.formData.categoryId,
						statusId: state.formData.statusId,
						employeeId: nextEmployeeId || null,
						locationId: nextLocationId || null,
						parentDevice
					})
						? ''
						: DeviceParentDevice.invalidMessage()
				}
			}
		}
		case 'peripheralIds': {
			return {
				...state,
				formData: {
					...state.formData,
					peripheralIds: action.payload.value
				}
			}
		}
		case 'stockNumber': {
			const stockNumber = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					stockNumber
				},
				errors: {
					...state.errors,
					stockNumber: DeviceStockNumber.isValid({
						value: stockNumber,
						status: state.formData.statusId
					})
						? ''
						: DeviceStockNumber.invalidMessage()
				}
			}
		}
		case 'observation': {
			const observation = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					observation
				}
			}
		}
		case 'computerName': {
			const computerName = action.payload.value.trim().toUpperCase()
			return {
				...state,
				formData: {
					...state.formData,
					computerName
				},
				errors: {
					...state.errors,
					computerName: ComputerName.isValid({
						value: computerName,
						status: state.formData.statusId
					})
						? ''
						: ComputerName.invalidMessage()
				}
			}
		}
		case 'processorId': {
			const processorId = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					processorId
				},
				errors: {
					...state.errors,
					processorId: ComputerProcessor.isValid({
						value: processorId,
						status: state.formData.statusId
					})
						? ''
						: ComputerProcessor.invalidMessage()
				}
			}
		}
		case 'hardDriveTypeId': {
			const hardDriveTypeId = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					hardDriveTypeId
				},
				errors: {
					...state.errors,
					hardDriveTypeId: ComputerHDDType.isValid({
						value: hardDriveTypeId,
						hardDriveCapacity: state.formData.hardDriveCapacityId
					})
						? ''
						: ComputerHDDType.invalidMessage()
				}
			}
		}

		case 'ipAddress': {
			const ipAddress = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					ipAddress
				},
				errors: {
					...state.errors,
					ipAddress: IPAddress.isValid({
						value: ipAddress,
						status: state.formData.statusId
					})
						? ''
						: IPAddress.invalidMessage()
				}
			}
		}
		case 'macAddress': {
			const macAddress = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					macAddress
				},
				errors: {
					...state.errors,
					macAddress: MACAddress.isValid({
						value: macAddress
					})
						? ''
						: MACAddress.invalidMessage(macAddress)
				}
			}
		}
		case 'health': {
			const health = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					health
				},
				errors: {
					...state.errors,
					health: HardDriveHealth.isValid({
						value: health
					})
						? ''
						: HardDriveHealth.invalidMessage()
				}
			}
		}

		default:
			return state
	}
}

const updateAddionalErrors = ({
	state,
	statusId,
	computerName,
	operatingSystemFamilyId,
	operatingSystemId,
	operatingSystemArqId,
	ipAddress,
	mainCategoryId,
	categoryId
}: {
	state: State
	statusId: DefaultDevice['statusId']
	categoryId: DefaultDevice['categoryId']
	mainCategoryId: DefaultDevice['mainCategoryId']
	computerName: DefaultDevice['computerName']
	operatingSystemId: DefaultDevice['operatingSystemId']
	operatingSystemFamilyId: DefaultDevice['operatingSystemFamilyId']
	operatingSystemArqId: DefaultDevice['operatingSystemArqId']
	ipAddress: DefaultDevice['ipAddress']
}) => {
	const isComputer = mainCategoryId === MainCategoryOptions.COMPUTER
	const isMFP = categoryId === CategoryOptions.MFP

	const additionalErrores: Pick<
		DevicesErrors,
		| 'computerName'
		| 'memoryRamCapacity'
		| 'processorId'
		| 'ipAddress'
		| 'operatingSystemFamilyId'
		| 'operatingSystemId'
		| 'operatingSystemArqId'
		| 'hardDriveCapacityId'
	> = {
		computerName:
			isComputer &&
			!ComputerName.isValid({
				value: computerName,
				status: statusId
			})
				? ComputerName.invalidMessage()
				: '',
		memoryRamCapacity:
			isComputer &&
			!MemoryRam.isValid({
				value: state.formData.memoryRam,
				status: statusId
			})
				? MemoryRam.invalidMessage()
				: '',
		processorId:
			isComputer &&
			!ComputerProcessor.isValid({
				value: state.formData.processorId,
				status: statusId
			})
				? ComputerProcessor.invalidMessage()
				: '',
		hardDriveCapacityId:
			isComputer &&
			!ComputerHDDCapacity.isValid({
				value: state.formData.hardDriveCapacityId,
				status: statusId
			})
				? ComputerHDDCapacity.invalidMessage()
				: '',
		operatingSystemFamilyId:
			isComputer &&
			!ComputerOsFamily.isValid({
				value: operatingSystemFamilyId,
				status: statusId,
				hardDriveCapacity: state.formData.hardDriveCapacityId
			})
				? ComputerOs.invalidMessage()
				: '',
		operatingSystemId:
			isComputer &&
			!ComputerOs.isValid({
				value: operatingSystemId,
				operatingSystemFamilyId: operatingSystemFamilyId
			})
				? ComputerOs.invalidMessage()
				: '',
		operatingSystemArqId:
			isComputer &&
			!ComputerOsArq.isValid({
				value: operatingSystemArqId,
				operatingSystem: operatingSystemId
			})
				? ComputerOsArq.invalidMessage()
				: '',
		ipAddress:
			isComputer &&
			!IPAddress.isValid({
				value: ipAddress,
				status: statusId
			})
				? IPAddress.invalidMessage()
				: isMFP && !IPAddressMFP.isValid(ipAddress)
					? IPAddressMFP.invalidMessage()
					: ''
	}

	return additionalErrores
}
