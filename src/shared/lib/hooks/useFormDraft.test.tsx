import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useFormDraft } from './useFormDraft'

describe('useFormDraft', () => {
	beforeEach(() => {
		localStorage.clear()
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('guarda borrador tras debounce y permite restaurarlo o descartarlo', () => {
		const baseline = { serial: '', observation: '' }
		const onRestore = vi.fn()

		const { rerender, unmount } = renderHook(
			({ formData, hasChanges }) =>
				useFormDraft({
					draftKey: 'device:new',
					formData,
					baselineData: baseline,
					hasChanges,
					onRestore,
					debounceMs: 300
				}),
			{
				initialProps: {
					formData: baseline,
					hasChanges: false
				}
			}
		)

		rerender({
			formData: { serial: 'SN-999', observation: 'En revisión' },
			hasChanges: true
		})

		act(() => {
			vi.advanceTimersByTime(350)
		})

		expect(localStorage.getItem('form-draft:device:new')).toContain('SN-999')
		unmount()

		const { result } = renderHook(() =>
			useFormDraft({
				draftKey: 'device:new',
				formData: baseline,
				baselineData: baseline,
				hasChanges: false,
				onRestore
			})
		)

		expect(result.current.hasDraft).toBe(true)

		act(() => {
			result.current.restoreDraft()
		})

		expect(onRestore).toHaveBeenCalledWith({ serial: 'SN-999', observation: 'En revisión' })
		expect(result.current.hasDraft).toBe(false)

		act(() => {
			result.current.discardDraft()
		})

		expect(localStorage.getItem('form-draft:device:new')).toBeNull()
	})
})
