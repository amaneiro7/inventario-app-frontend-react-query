export abstract class StringCriteriaValueObject {
	constructor(protected criteriaValue: string) {}

	public value(): string {
		return this.criteriaValue
	}
}
