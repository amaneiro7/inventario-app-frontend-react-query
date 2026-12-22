import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import FormDevice from './FormDevice'

const mockUseCreateDevice = vi.fn()
const mockHasPermission = vi.fn()
const mockUserRoleId = vi.fn()

vi.mock('@/entities/devices/devices/infra/hook/useCreateDevice', () => ({
	useCreateDevice: () => mockUseCreateDevice()
}))

vi.mock('@/features/auth/hook/useHasPermission', () => ({
	useHasPermission: (permission: string) => mockHasPermission(permission)
}))

vi.mock('@/features/auth/model/useAuthStore', () => ({
	useAuthStore: (selector: (state: { user: { roleId: string } | null }) => unknown) =>
		selector({ user: { roleId: mockUserRoleId() } })
}))

vi.mock('@/features/device-by-serial-search/ui/SerialSearch', () => ({
	SerialSearch: () => <div>Buscador por serial</div>
}))

vi.mock('@/entities/devices/devices/infra/ui/DeviceForm/DeviceInputs', () => ({
	DeviceInputs: ({
		canEdit,
		canEditImmutableFields
	}: {
		canEdit: boolean
		canEditImmutableFields?: boolean
	}) => (
		<div
			data-testid="device-inputs-stub"
			data-can-edit={String(canEdit)}
			data-can-edit-immutable={String(Boolean(canEditImmutableFields))}
		/>
	)
}))

const createBaseHookResult = (overrides: Record<string, unknown> = {}) => ({
	key: 'device-dev-1',
	formData: {
		id: 'dev-1',
		serial: 'SN-100',
		history: [],
		updatedAt: '2026-12-20T10:00:00.000Z'
	},
	initialData: { id: 'dev-1', serial: 'SN-100' },
	deviceData: undefined,
	mode: 'edit',
	errors: {},
	disabled: {},
	required: {},
	isError: false,
	isLoading: false,
	isNotFound: false,
	isForbidden: false,
	hasChanges: false,
	hasDraft: false,
	draftSavedAt: null,
	restoreDraft: vi.fn(),
	discardDraft: vi.fn(),
	isSubmitting: false,
	submitError: null,
	isConflictError: false,
	reloadAfterConflict: vi.fn(),
	onRetry: vi.fn(),
	handleChange: vi.fn(),
	handleLocation: vi.fn(),
	handleMemory: vi.fn(),
	handleModel: vi.fn(),
	handleParentDevice: vi.fn(),
	handleSubmit: vi.fn(),
	discardChanges: vi.fn(),
	...overrides
})

describe('FormDevice integration', () => {
	beforeEach(() => {
		mockHasPermission.mockReset()
		mockUserRoleId.mockReset()
	})

	it('muestra banner de conflicto 409 con acción Recargar datos y restringe campos inmutables sin permiso', async () => {
		const user = userEvent.setup()
		const reloadAfterConflict = vi.fn()
		mockHasPermission.mockImplementation(perm => perm === 'devices:update')
		mockUserRoleId.mockReturnValue('2')
		mockUseCreateDevice.mockReturnValue(
			createBaseHookResult({
				submitError: 'El registro fue modificado por otro usuario.',
				isConflictError: true,
				reloadAfterConflict
			})
		)

		render(
			<MemoryRouter>
				<FormDevice />
			</MemoryRouter>
		)

		const inputs = await screen.findByTestId('device-inputs-stub')
		expect(inputs).toHaveAttribute('data-can-edit', 'true')
		expect(inputs).toHaveAttribute('data-can-edit-immutable', 'false')

		await user.click(screen.getByRole('button', { name: 'Recargar datos' }))
		expect(reloadAfterConflict).toHaveBeenCalledTimes(1)
	})

	it('bloquea edición ante política ABAC 403 y permite restaurar borrador local', async () => {
		const user = userEvent.setup()
		const restoreDraft = vi.fn()
		mockHasPermission.mockReturnValue(true)
		mockUserRoleId.mockReturnValue('1')
		mockUseCreateDevice.mockReturnValue(
			createBaseHookResult({
				isForbidden: true,
				hasDraft: true,
				draftSavedAt: '2026-12-21T19:00:00.000Z',
				restoreDraft
			})
		)

		render(
			<MemoryRouter>
				<FormDevice />
			</MemoryRouter>
		)

		const inputs = await screen.findByTestId('device-inputs-stub')
		expect(inputs).toHaveAttribute('data-can-edit', 'false')
		expect(inputs).toHaveAttribute('data-can-edit-immutable', 'true')
		expect(
			screen.getByText(
				'No tienes permiso para acceder a este equipo según tu política de acceso.'
			)
		).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Restaurar borrador' }))
		expect(restoreDraft).toHaveBeenCalledTimes(1)
	})
})
