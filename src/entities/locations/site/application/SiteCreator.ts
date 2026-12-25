import { type SiteParams } from '../domain/dto/Site.dto'
import { Site } from '../domain/entity/Site'
import { type SiteRepository } from '../domain/repository/SiteRepository'
import { SiteId } from '../domain/value-object/SiteId'

export class SiteCreator {
	constructor(private readonly repository: SiteRepository) {}

	async create(params: SiteParams): Promise<{ message: string }> {
		const payload = Site.create(params).toPrimitives()
		return params.id
			? await this.repository.update({ id: new SiteId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
