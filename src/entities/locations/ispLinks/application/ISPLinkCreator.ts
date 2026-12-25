import { type ISPLinkParams } from '../domain/dto/ISPLink.dto'
import { ISPLink } from '../domain/entity/ISPLink'
import { type ISPLinkRepository } from '../domain/repository/ISPLinkRepository'
import { ISPLinkId } from '../domain/value-object/ISPLinkId'

export class ISPLinkCreator {
	constructor(private readonly repository: ISPLinkRepository) {}

	async create(params: ISPLinkParams): Promise<{ message: string }> {
		const payload = ISPLink.create(params).toPrimitives()
		return params.id
			? await this.repository.update({ id: new ISPLinkId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
