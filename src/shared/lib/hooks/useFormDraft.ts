import { useCallback, useEffect, useMemo, useState } from 'react'
import { isDeepEqual } from '@/shared/lib/utils/isDeepEqual'

interface StoredDraft<T> {
	data: T
	savedAt: string
}

interface UseFormDraftOptions<T> {
	draftKey: string
	formData: T
	baselineData?: T
	hasChanges: boolean
	enabled?: boolean
	isSubmitting?: boolean
	onRestore: (data: T) => void
	debounceMs?: number
}

const readStoredDraft = <T,>(storageKey: string): StoredDraft<T> | null => {
	try {
		if (typeof localStorage === 'undefined') return null
		const raw = localStorage.getItem(storageKey)
		if (!raw) return null
		const parsed = JSON.parse(raw) as Partial<StoredDraft<T>>
		if (!parsed || typeof parsed !== 'object' || parsed.data === undefined || !parsed.savedAt) {
			return null
		}
		return {
			data: parsed.data,
			savedAt: parsed.savedAt
		}
	} catch {
		return null
	}
}

const removeStoredDraft = (storageKey: string): void => {
	try {
		if (typeof localStorage === 'undefined') return
		localStorage.removeItem(storageKey)
	} catch {
		// Ignorar errores de acceso a localStorage
	}
}

const writeStoredDraft = <T,>(storageKey: string, data: T): void => {
	try {
		if (typeof localStorage === 'undefined') return
		const payload: StoredDraft<T> = {
			data,
			savedAt: new Date().toISOString()
		}
		localStorage.setItem(storageKey, JSON.stringify(payload))
	} catch {
		// Ignorar errores de cuota o acceso a localStorage
	}
}

/**
 * Persiste borradores locales de formularios extensos en `localStorage` y expone
 * utilidades para restaurarlos o descartarlos cuando el usuario regresa al formulario.
 */
export function useFormDraft<T>({
	draftKey,
	formData,
	baselineData,
	hasChanges,
	enabled = true,
	isSubmitting = false,
	onRestore,
	debounceMs = 600
}: UseFormDraftOptions<T>) {
	const storageKey = `form-draft:${draftKey}`
	const [dismissedKey, setDismissedKey] = useState<string | null>(null)

	const pendingDraft = useMemo(() => {
		if (!enabled || hasChanges || dismissedKey === storageKey) {
			return null
		}
		const stored = readStoredDraft<T>(storageKey)
		if (!stored) {
			return null
		}
		if (baselineData !== undefined && isDeepEqual(stored.data, baselineData)) {
			return null
		}
		return stored
	}, [storageKey, enabled, hasChanges, dismissedKey, baselineData])

	useEffect(() => {
		if (!enabled || isSubmitting || !hasChanges || pendingDraft !== null) {
			return
		}
		const timer = setTimeout(() => {
			writeStoredDraft(storageKey, formData)
		}, debounceMs)

		return () => clearTimeout(timer)
	}, [storageKey, formData, hasChanges, enabled, isSubmitting, pendingDraft, debounceMs])

	const restoreDraft = useCallback(() => {
		if (!pendingDraft) return
		setDismissedKey(storageKey)
		onRestore(structuredClone(pendingDraft.data))
	}, [pendingDraft, onRestore, storageKey])

	const discardDraft = useCallback(() => {
		removeStoredDraft(storageKey)
		setDismissedKey(storageKey)
	}, [storageKey])

	const clearDraft = useCallback(() => {
		removeStoredDraft(storageKey)
		setDismissedKey(storageKey)
	}, [storageKey])

	return {
		hasDraft: pendingDraft !== null,
		draftSavedAt: pendingDraft?.savedAt ?? null,
		restoreDraft,
		discardDraft,
		clearDraft
	}
}
