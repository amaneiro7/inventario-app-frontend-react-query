import React, { useCallback, useMemo, useState } from 'react'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { CLearCacheUseCase } from '../../application/ClearCacheUseCase'
import {
	CACHE_CLEAR_CATALOG,
	type CacheCatalogItem
} from '../../domain/cacheCatalog'
import { CLearCacheService } from '../service/adminClearCachet.service'

const repository = new CLearCacheService()
const clearCacheUseCase = new CLearCacheUseCase(repository, useAuthStore.getState().events)

const SELECTABLE_CATALOG = CACHE_CLEAR_CATALOG.filter(item => item.key !== 'all')

export const useClearCache = () => {
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [submitError, setSubmitError] = useState<string | null>(null)
	const [customPattern, setCustomPattern] = useState('')
	const [searchQuery, setSearchQuery] = useState('')
	const [selectedKeys, setSelectedKeys] = useState<string[]>([])

	const selectedKeySet = useMemo(() => new Set(selectedKeys), [selectedKeys])

	const toggleKey = useCallback((key: string) => {
		setSelectedKeys(prev =>
			prev.includes(key) ? prev.filter(item => item !== key) : [...prev, key]
		)
	}, [])

	const toggleGroup = useCallback((items: CacheCatalogItem[]) => {
		setSelectedKeys(prev => {
			const groupKeys = items.map(item => item.key)
			const allSelected = groupKeys.every(key => prev.includes(key))
			if (allSelected) {
				const groupSet = new Set(groupKeys)
				return prev.filter(key => !groupSet.has(key))
			}
			return Array.from(new Set([...prev, ...groupKeys]))
		})
	}, [])

	const clearSelection = useCallback(() => {
		setSelectedKeys([])
	}, [])

	const selectedPatterns = useMemo(() => {
		const patternMap = new Map(SELECTABLE_CATALOG.map(item => [item.key, item.pattern]))
		return Array.from(
			new Set(
				selectedKeys
					.map(key => patternMap.get(key))
					.filter((pattern): pattern is string => Boolean(pattern))
			)
		)
	}, [selectedKeys])

	const executeClear = useCallback(async (payload: { pattern?: string; patterns?: string[] }) => {
		setIsSubmitting(true)
		setSubmitError(null)
		try {
			await clearCacheUseCase.execute(payload)
			return true
		} catch (err) {
			setSubmitError(err instanceof Error ? err.message : String(err))
			return false
		} finally {
			setIsSubmitting(false)
		}
	}, [])

	const clearAllCache = useCallback(async () => {
		const ok = await executeClear({ pattern: '*' })
		if (ok) {
			setSelectedKeys([])
		}
	}, [executeClear])

	const clearSelectedPatterns = useCallback(async () => {
		if (selectedPatterns.length === 0) return
		const ok = await executeClear({ patterns: selectedPatterns })
		if (ok) {
			setSelectedKeys([])
		}
	}, [executeClear, selectedPatterns])

	const handleCustomPatternChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		setCustomPattern(event.target.value)
	}, [])

	const clearCustomPattern = useCallback(
		async (event: React.FormEvent) => {
			event.preventDefault()
			const trimmed = customPattern.trim()
			if (!trimmed) return
			const ok = await executeClear({ pattern: trimmed })
			if (ok) {
				setCustomPattern('')
			}
		},
		[customPattern, executeClear]
	)

	return {
		isSubmitting,
		submitError,
		customPattern,
		searchQuery,
		setSearchQuery,
		selectedKeys,
		selectedKeySet,
		selectedPatterns,
		toggleKey,
		toggleGroup,
		clearSelection,
		clearAllCache,
		clearSelectedPatterns,
		handleCustomPatternChange,
		clearCustomPattern
	}
}
