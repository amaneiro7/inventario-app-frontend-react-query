import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class LocationName extends StringValueObject {
	static readonly NAME_MIN_LENGTH = 3
	static readonly NAME_MAX_LENGTH = 100
	static readonly regex = /^[a-zA-ZÀ-ÿ0-9()\-.,\s]*$/

	constructor(value: string) {
		super(value)
		if (!LocationName.isValid(value)) {
			throw new Error(LocationName.invalidMessage(value))
		}
	}

	public static isValid(value: string): boolean {
		const validFormat = LocationName.regex.test(value)
		const validLength =
			value.length >= LocationName.NAME_MIN_LENGTH &&
			value.length <= LocationName.NAME_MAX_LENGTH
		return validFormat && validLength
	}

	public static invalidMessage(value: string): string {
		const errors: string[] = []
		if (!LocationName.regex.test(value)) {
			errors.push(
				'El nombre solo puede contener letras mayúsculas, minúsculas, números y los caracteres especiales ()-,.'
			)
		}
		if (
			value.length < LocationName.NAME_MIN_LENGTH ||
			value.length > LocationName.NAME_MAX_LENGTH
		) {
			errors.push(
				`${value} no es un nombre válido. Debe tener entre ${LocationName.NAME_MIN_LENGTH} y ${LocationName.NAME_MAX_LENGTH} caracteres`
			)
		}
		return errors.join(' ')
	}
}
