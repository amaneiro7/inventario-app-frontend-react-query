import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { type ModelComputerParams } from '../domain/dto/ModelComputer.dto'
import { type ModelKeyboardParams } from '../domain/dto/ModelKeyboard.dto'
import { type ModelLaptopParams } from '../domain/dto/ModelLaptop.dto'
import { type ModelMonitorParams } from '../domain/dto/ModelMonitor.dto'
import { type ModelPrinterParams } from '../domain/dto/ModelPrinter.dto'
import { Model } from '../domain/entity/Model'
import { ModelComputer } from '../domain/entity/ModelComputer'
import { ModelKeyboard } from '../domain/entity/ModelKeyboard'
import { ModelLaptop } from '../domain/entity/ModelLaptop'
import { ModelMonitor } from '../domain/entity/ModelMonitor'
import { ModelPrinter } from '../domain/entity/ModelPrinter'
import { type ModelRepository } from '../domain/repository/ModelRepository'
import { ModelId } from '../domain/value-object/ModelId'

export type Params =
	| ModelComputerParams
	| ModelLaptopParams
	| ModelKeyboardParams
	| ModelMonitorParams
	| ModelPrinterParams

export class ModelCreator {
	constructor(private readonly repository: ModelRepository) {}

	async create(params: Params): Promise<{ message: string }> {
		let model:
			| Model
			| ModelComputer
			| ModelLaptop
			| ModelMonitor
			| ModelPrinter
			| ModelKeyboard
		switch (params.categoryId) {
			case CategoryOptions.COMPUTER:
			case CategoryOptions.ALLINONE:
			case CategoryOptions.SERVER:
				model = ModelComputer.create(params)
				break
			case CategoryOptions.LAPTOP:
				model = ModelLaptop.create(params)
				break
			case CategoryOptions.MONITOR:
			case CategoryOptions.TELEVISORES:
				model = ModelMonitor.create(params)
				break
			case CategoryOptions.INKPRINTER:
			case CategoryOptions.LASERPRINTER:
				model = ModelPrinter.create(params)
				break
			case CategoryOptions.KEYBOARD:
				model = ModelKeyboard.create(params)
				break
			default:
				model = Model.create(params)
		}

		const payload = model.toPrimitives()

		return params.id
			? await this.repository.update({ id: new ModelId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
