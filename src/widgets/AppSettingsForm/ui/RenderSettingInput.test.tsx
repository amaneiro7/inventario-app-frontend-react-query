import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SettingsTypeEnum } from '@/entities/appSettings/domain/value-object/AppSettingsType'
import { RenderSettingInput } from './RenderSettingInput'

vi.mock('@/entities/employee/unidad/infra/ui/UnidadComboBox', () => ({
	UnidadCombobox: ({
		name,
		value,
		handleChange
	}: {
		name: string
		value: string
		handleChange: (n: string, v: string) => void
	}) => (
		<select
			aria-label="Unidad responsable"
			data-testid={`unidad-${name}`}
			value={value}
			onChange={e => handleChange(name, e.target.value)}
		>
			<option value="">Sin seleccionar</option>
			<option value="uni-sec">Seguridad Informática</option>
		</select>
	)
}))

vi.mock('@/entities/software/infra/useSoftwareQueries', () => ({
	useSoftwareList: () => ({
		data: {
			data: [
				{
					id: 'sw-eset',
					name: 'ESET Endpoint',
					publisher: 'ESET',
					softwareType: 'ANTIVIRUS'
				}
			]
		}
	})
}))

describe('RenderSettingInput (security_compliance)', () => {
	it('usa selector de Unidad para llaves SECURITY_ANTIVIRUS_*_UNIT_ID', async () => {
		const handleChange = vi.fn()
		render(
			<RenderSettingInput
				setting={{
					key: 'SECURITY_ANTIVIRUS_TASK_UNIT_ID',
					value: '',
					name: 'Unidad de Seguridad',
					description: 'Unidad destino de tareas',
					type: SettingsTypeEnum.STRING,
					group: 'security_compliance',
					isEditable: true,
					isProtected: false
				}}
				handleChange={handleChange}
			/>
		)

		const select = await screen.findByLabelText('Unidad responsable')
		fireEvent.change(select, { target: { value: 'uni-sec' } })

		expect(handleChange).toHaveBeenCalledWith(
			'SECURITY_ANTIVIRUS_TASK_UNIT_ID',
			'uni-sec',
			SettingsTypeEnum.STRING
		)
	})

	it('usa selector de Software ANTIVIRUS para llaves SECURITY_ANTIVIRUS_*_SOFTWARE_ID', () => {
		const handleChange = vi.fn()
		render(
			<RenderSettingInput
				setting={{
					key: 'SECURITY_ANTIVIRUS_DEFAULT_SOFTWARE_ID',
					value: '',
					name: 'Antivirus por defecto',
					description: 'Software antivirus corporativo',
					type: SettingsTypeEnum.STRING,
					group: 'security_compliance',
					isEditable: true,
					isProtected: false
				}}
				handleChange={handleChange}
			/>
		)

		const select = screen.getByLabelText('Software Antivirus')
		fireEvent.change(select, { target: { value: 'sw-eset' } })

		expect(handleChange).toHaveBeenCalledWith(
			'SECURITY_ANTIVIRUS_DEFAULT_SOFTWARE_ID',
			'sw-eset',
			SettingsTypeEnum.STRING
		)
	})
})
