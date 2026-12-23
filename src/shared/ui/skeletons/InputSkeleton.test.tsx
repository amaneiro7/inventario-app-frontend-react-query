import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ListWrapperSkeleton } from '@/app/layouts/ListWrapperSkeleton'
import { DeviceFormSkeletonLayout } from '@/entities/devices/devices/infra/ui/DeviceForm/DeviceFormLayoutSkeleton'
import { FormSkeletonLayout } from '@/widgets/FormContainer/FormSkeletonLayout'
import { PrimaryFilterSkeleton } from '@/widgets/tables/PrimaryFilterSkeleton'
import { InputSkeleton } from './InputSkeleton'

describe('Skeletons alineados al tamaño actual de inputs y dark mode', () => {
	it('InputSkeleton mantiene altura exacta de .inputBox (h-[3.35rem]) y soporte dark mode', () => {
		const { container } = render(<InputSkeleton withHelpTooltip />)
		const wrapper = container.firstElementChild as HTMLElement
		expect(wrapper.className).toContain('h-[3.35rem]')
		expect(wrapper.children).toHaveLength(2)
		expect(wrapper.children[0].className).toContain('dark:bg-slate-700/80')
	})

	it('PrimaryFilterSkeleton evita colapso vertical (sin h-10 fijo ni form anidado)', () => {
		render(<PrimaryFilterSkeleton inputQuantity={6} />)
		const filterContainer = screen.getByLabelText('Cargando filtros')
		expect(filterContainer.tagName).toBe('DIV')
		expect(filterContainer.className).not.toContain('h-10')
		expect(filterContainer.children).toHaveLength(6)
	})

	it('ListWrapperSkeleton y FormSkeletonLayout renderizan con estructura completa y clases dark', () => {
		const { container: listContainer } = render(<ListWrapperSkeleton />)
		expect(listContainer.querySelector('[aria-label="Cargando filtros"]')).toBeInTheDocument()
		expect(listContainer.querySelector('[aria-label="Cargando resultados..."]')).toBeInTheDocument()
		expect(listContainer.querySelectorAll('.h-8.min-h-8')).toHaveLength(10)

		const { container: formContainer } = render(
			<FormSkeletonLayout>
				<DeviceFormSkeletonLayout />
			</FormSkeletonLayout>
		)
		expect(formContainer.querySelectorAll('.h-\\[3\\.35rem\\]').length).toBeGreaterThanOrEqual(12)
	})
})
