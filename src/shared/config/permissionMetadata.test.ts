import { describe, expect, it } from 'vitest'
import { describePermission } from './permissionMetadata'

describe('describePermission', () => {
	it('traduce permisos conocidos a etiquetas legibles, módulo y nivel de riesgo', () => {
		expect(describePermission('devices:read-list')).toMatchObject({
			moduleLabel: 'Equipos y Activos',
			actionLabel: 'Ver listado',
			level: 'read',
			levelLabel: 'Lectura'
		})

		expect(describePermission('tickets:create-on-behalf')).toMatchObject({
			moduleLabel: 'Mesa de Ayuda y Tickets',
			actionLabel: 'Crear por terceros',
			level: 'write',
			levelLabel: 'Escritura'
		})

		expect(describePermission('admin:clear-cache')).toMatchObject({
			moduleLabel: 'Administración',
			actionLabel: 'Limpiar caché',
			level: 'sensitive',
			levelLabel: 'Sensible / Admin'
		})
	})

	it('maneja permisos con múltiples dos puntos y genera fallback para claves nuevas', () => {
		expect(describePermission('dashboard:hardware-evaluation-dashboard:download')).toMatchObject(
			{
				resource: 'dashboard',
				action: 'hardware-evaluation-dashboard:download',
				moduleLabel: 'Dashboards',
				actionLabel: 'Descargar evaluación de hardware',
				level: 'read'
			}
		)

		expect(describePermission('custom-module:delete-item')).toMatchObject({
			moduleLabel: 'Custom Module',
			actionLabel: 'Delete Item',
			level: 'sensitive'
		})
	})
})
