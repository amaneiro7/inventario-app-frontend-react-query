import { describe, expect, it } from 'vitest'
import {
	resolveCargoHierarchyRank,
	sortCargosByHierarchy,
	sortEmployeesByCargoHierarchy
} from './cargoHierarchy'

describe('cargoHierarchy', () => {
	it('asigna rangos ascendentes de mayor a menor jerarquía', () => {
		const ordered = [
			'Presidente',
			'Vicepresidente Ejecutivo',
			'Vicepresidente',
			'Director de TI',
			'Gerente General',
			'Gerente de Infraestructura',
			'Subgerente',
			'Superintendente',
			'Jefe de Soporte',
			'Coordinador Regional',
			'Líder Técnico',
			'Especialista de Redes',
			'Analista Senior',
			'Técnico de Campo',
			'Asistente Administrativo',
			'Pasante de Sistemas',
			'Rol Personalizado',
			null
		]

		for (let i = 0; i < ordered.length - 1; i++) {
			expect(resolveCargoHierarchyRank(ordered[i])).toBeLessThan(
				resolveCargoHierarchyRank(ordered[i + 1])
			)
		}
	})

	it('ordena cargos por jerarquía y desempata alfabéticamente', () => {
		const cargos = [
			{ id: '1', name: 'Técnico de Soporte' },
			{ id: '2', name: 'Especialista Redes' },
			{ id: '3', name: 'Gerente de Tecnología' },
			{ id: '4', name: 'Coordinador Soporte' },
			{ id: '5', name: 'Coordinador Infraestructura' }
		]

		expect(sortCargosByHierarchy(cargos).map(c => c.name)).toEqual([
			'Gerente de Tecnología',
			'Coordinador Infraestructura',
			'Coordinador Soporte',
			'Especialista Redes',
			'Técnico de Soporte'
		])
	})

	it('ordena empleados poniendo primero jefes, tolera acentos y deja sin cargo al final', () => {
		const employees = [
			{ id: 'e1', name: 'Carlos', lastName: 'Ruiz', userName: 'cruiz', cargo: null },
			{
				id: 'e2',
				name: 'Ana',
				lastName: 'Pérez',
				userName: 'aperez',
				cargo: { name: 'Técnico de Soporte' }
			},
			{
				id: 'e3',
				name: 'Luis',
				lastName: 'Gómez',
				userName: 'lgomez',
				cargo: { name: 'Líder de Mesa' }
			},
			{
				id: 'e4',
				name: 'Beatriz',
				lastName: 'Soto',
				userName: 'bsoto',
				cargo: { name: 'Jefe de Operaciones' }
			},
			{
				id: 'e5',
				name: 'Alberto',
				lastName: 'Díaz',
				userName: 'adiaz',
				cargo: { name: 'Jefe de Operaciones' }
			}
		]

		expect(sortEmployeesByCargoHierarchy(employees).map(e => e.id)).toEqual([
			'e5',
			'e4',
			'e3',
			'e2',
			'e1'
		])
	})
})
