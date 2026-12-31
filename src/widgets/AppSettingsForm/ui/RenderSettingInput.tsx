import { lazy, Suspense } from 'react'
import { useSoftwareList } from '@/entities/software/infra/useSoftwareQueries'
import { Input } from '@/shared/ui/Input/Input'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Badge } from '@/shared/ui/Badge'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { Switch } from '@/shared/ui/Switch'
import { SettingArrayInput } from './SettingArrayInput'
import { SettingsDayOfWeekSelect } from './SettingsDayOfWeekSelect'
import type { AppSettingsDto } from '../../../entities/appSettings/domain/dto/AppSettings.dto'
import type { SettingsTypeEnum } from '@/entities/appSettings/domain/value-object/AppSettingsType'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)

function SecuritySoftwareSettingSelect({
	setting,
	handleChange
}: {
	setting: AppSettingsDto
	handleChange: (key: string, value: string, type: SettingsTypeEnum) => void
}) {
	const { data } = useSoftwareList({ softwareType: 'ANTIVIRUS', pageSize: 100 })
	const options = data?.data ?? []

	return (
		<div className="w-64 sm:w-72">
			<FloatingSelect
				id={setting.key}
				name={setting.key}
				label="Software Antivirus"
				value={setting.value}
				onChange={event => handleChange(setting.key, event.target.value, setting.type)}
			>
				<option value="">Sin seleccionar</option>
				{options.map(sw => (
					<option key={sw.id} value={sw.id}>
						{sw.name} ({sw.publisher})
					</option>
				))}
			</FloatingSelect>
		</div>
	)
}

export function RenderSettingInput({
	handleChange,
	setting
}: {
	setting: AppSettingsDto
	handleChange: (key: string, value: string, type: SettingsTypeEnum) => void
}) {
	if (!setting.isEditable) {
		return <Badge variant="secondary">Solo lectura</Badge>
	}

	if (setting.type !== 'boolean' && setting.key.startsWith('SECURITY_ANTIVIRUS_')) {
		if (/(_UNIT_ID|_UNIDAD_ID)$/i.test(setting.key)) {
			return (
				<div className="w-64 sm:w-72">
					<Suspense fallback={<InputFallback />}>
						<UnidadCombobox
							method="search"
							name={setting.key}
							label="Unidad responsable"
							value={setting.value}
							handleChange={(_name, val) =>
								handleChange(setting.key, String(val ?? ''), setting.type)
							}
						/>
					</Suspense>
				</div>
			)
		}

		if (/_SOFTWARE_ID$/i.test(setting.key)) {
			return <SecuritySoftwareSettingSelect setting={setting} handleChange={handleChange} />
		}
	}

	switch (setting.type) {
		case 'boolean':
			return (
				<Switch
					checked={setting.value === 'true'}
					onCheckedChange={checked =>
						handleChange(setting.key, String(checked), setting.type)
					}
				/>
			)
		case 'number':
			return (
				<Input
					id={setting.key}
					label=""
					name={setting.key}
					type="number"
					value={setting.value}
					onChange={e => handleChange(setting.key, e.target.value, setting.type)}
					className="max-w-xs"
				/>
			)

		case 'array':
			return (
				<SettingArrayInput
					value={setting.value}
					onChange={newValue => handleChange(setting.key, newValue, setting.type)}
				/>
			)

		case 'dayOfWeek':
			return (
				<SettingsDayOfWeekSelect
					value={setting.value}
					onChange={newValue => handleChange(setting.key, newValue, setting.type)}
				/>
			)

		default:
			return (
				<Input
					id={setting.key}
					label=""
					type={setting.isProtected ? 'password' : 'text'}
					name={setting.key}
					value={setting.value}
					placeholder={setting.isProtected ? 'Ingrese nueva contraseña' : ''}
					onChange={e => handleChange(setting.key, e.target.value, setting.type)}
					className="max-w-xs"
				/>
			)
	}
}
