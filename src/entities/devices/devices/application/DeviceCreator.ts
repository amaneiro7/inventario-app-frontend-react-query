import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { type Params } from '../domain/dto/Device.dto'
import { Device } from '../domain/entity/Device'
import { DeviceComputer } from '../domain/entity/DeviceComputer'
import { DeviceHardDrive } from '../domain/entity/DeviceHardDrive'
import { DevicePrinter } from '../domain/entity/DevicePrinter'
import { type DeviceRepository } from '../domain/repository/DeviceRepository'
import { DeviceId } from '../domain/value-object/DeviceId'

export class DeviceCreator {
	constructor(private readonly repository: DeviceRepository) {}

	async create(params: Params): Promise<{ message: string }> {
		let device: Device | DeviceComputer | DeviceHardDrive | DevicePrinter

		switch (params.categoryId) {
			case CategoryOptions.COMPUTER:
			case CategoryOptions.ALLINONE:
			case CategoryOptions.LAPTOP:
			case CategoryOptions.SERVER:
				device = DeviceComputer.create(params)
				break
			case CategoryOptions.HARDDRIVE:
				device = DeviceHardDrive.create(params)
				break
			case CategoryOptions.MFP:
			case CategoryOptions.LASERPRINTER:
			case CategoryOptions.INKPRINTER:
				device = DevicePrinter.create(params)
				break
			default:
				device = Device.create(params)
		}

		const basePayload = device.toPrimitives()
		const payload =
			params.id && typeof params.version === 'number'
				? { ...basePayload, version: params.version }
				: basePayload

		return params.id
			? await this.repository.update({ id: new DeviceId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
