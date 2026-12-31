import { useCallback, useMemo, useRef, useState } from 'react'
import {
	buildDependencyKey,
	type DeviceImportApplyDto,
	type DeviceImportPreviewDto,
	type ImportUnresolvedDependencyDto,
	type InlineImportAlias
} from '@/entities/deviceImport/domain/deviceImport.types'
import {
	useApplyDeviceImport,
	usePreviewDeviceImport,
	useSaveImportAliases
} from '@/entities/deviceImport/infra/useDeviceImportQueries'
import type { ModalRef } from '@/shared/ui/Modal/Modal'

export type WizardStep = 1 | 2 | 3

interface UseDeviceImportWizardProps {
	canManageAliases: boolean
}

export const useDeviceImportWizard = ({ canManageAliases }: UseDeviceImportWizardProps) => {
	const errorsDialogRef = useRef<ModalRef>(null)

	const [currentStep, setCurrentStep] = useState<WizardStep>(1)
	const [file, setFile] = useState<File | null>(null)
	const [defaultHardDriveTypeId, setDefaultHardDriveTypeId] = useState('')
	const [preview, setPreview] = useState<DeviceImportPreviewDto | null>(null)
	const [inlineAliasMap, setInlineAliasMap] = useState<Record<string, InlineImportAlias>>({})
	const [selectedRowNumbers, setSelectedRowNumbers] = useState<Set<number>>(() => new Set())
	const [persistInlineAliases, setPersistInlineAliases] = useState(true)
	const [applyResult, setApplyResult] = useState<DeviceImportApplyDto | null>(null)

	const previewMutation = usePreviewDeviceImport()
	const applyMutation = useApplyDeviceImport()
	const saveAliasesMutation = useSaveImportAliases()

	const inlineAliases = useMemo(() => Object.values(inlineAliasMap), [inlineAliasMap])

	const syncSelectionFromPreview = useCallback((nextPreview: DeviceImportPreviewDto) => {
		const nextSelection = new Set<number>()
		for (const item of nextPreview.items) {
			if (item.action === 'CREATE' || item.action === 'UPDATE') {
				nextSelection.add(item.rowNumber)
			}
		}
		setSelectedRowNumbers(nextSelection)
	}, [])

	const executePreview = useCallback(
		async (aliasesToUse: InlineImportAlias[], autoAdvance: boolean) => {
			if (!file) return
			try {
				const data = await previewMutation.mutateAsync({
					file,
					inlineAliases: aliasesToUse,
					defaultHardDriveTypeId: defaultHardDriveTypeId || undefined
				})
				setPreview(data)
				setApplyResult(null)
				syncSelectionFromPreview(data)
				if (autoAdvance) {
					setCurrentStep(data.unresolvedDependencies.length > 0 ? 2 : 3)
				}
			} catch {
				// El hook ya notifica el error mediante EventManager
			}
		},
		[file, defaultHardDriveTypeId, previewMutation, syncSelectionFromPreview]
	)

	const handleFileChange = useCallback((nextFile: File | null) => {
		setFile(nextFile)
		setPreview(null)
		setApplyResult(null)
		setInlineAliasMap({})
		setSelectedRowNumbers(new Set())
		setCurrentStep(1)
	}, [])

	const handleSelectMapping = useCallback(
		(dependency: ImportUnresolvedDependencyDto, targetId: string) => {
			const key = buildDependencyKey(
				dependency.entityType,
				dependency.normalizedSource,
				dependency.sourceValue
			)
			setInlineAliasMap(prev => ({
				...prev,
				[key]: {
					entityType: dependency.entityType,
					sourceValue: dependency.sourceValue,
					targetId
				}
			}))
		},
		[]
	)

	const handleClearMapping = useCallback((dependency: ImportUnresolvedDependencyDto) => {
		const key = buildDependencyKey(
			dependency.entityType,
			dependency.normalizedSource,
			dependency.sourceValue
		)
		setInlineAliasMap(prev => {
			const next = { ...prev }
			delete next[key]
			return next
		})
	}, [])

	const handleSaveAliasesAndRePreview = useCallback(async () => {
		if (!file || inlineAliases.length === 0) return
		try {
			await saveAliasesMutation.mutateAsync(inlineAliases)
			setInlineAliasMap({})
			await executePreview([], true)
		} catch {
			// Notificado por el hook
		}
	}, [file, inlineAliases, saveAliasesMutation, executePreview])

	const handleToggleRow = useCallback((rowNumber: number) => {
		setSelectedRowNumbers(prev => {
			const next = new Set(prev)
			if (next.has(rowNumber)) {
				next.delete(rowNumber)
			} else {
				next.add(rowNumber)
			}
			return next
		})
	}, [])

	const handleToggleAllApplicable = useCallback(
		(checked: boolean) => {
			if (!preview || !checked) {
				setSelectedRowNumbers(new Set())
				return
			}
			syncSelectionFromPreview(preview)
		},
		[preview, syncSelectionFromPreview]
	)

	const handleConfirmApply = useCallback(async () => {
		if (!file || !preview) return
		const applicableCount = preview.items.filter(
			item => item.action === 'CREATE' || item.action === 'UPDATE'
		).length
		const sendRowNumbers =
			selectedRowNumbers.size > 0 && selectedRowNumbers.size < applicableCount
				? Array.from(selectedRowNumbers)
				: undefined

		try {
			const result = await applyMutation.mutateAsync({
				file,
				inlineAliases,
				persistInlineAliases: canManageAliases ? persistInlineAliases : false,
				rowNumbers: sendRowNumbers,
				defaultHardDriveTypeId: defaultHardDriveTypeId || undefined
			})
			setApplyResult(result)
		} catch {
			// Notificado por el hook
		}
	}, [
		file,
		preview,
		selectedRowNumbers,
		inlineAliases,
		canManageAliases,
		persistInlineAliases,
		defaultHardDriveTypeId,
		applyMutation
	])

	const handleReset = useCallback(() => {
		setFile(null)
		setDefaultHardDriveTypeId('')
		setPreview(null)
		setInlineAliasMap({})
		setSelectedRowNumbers(new Set())
		setPersistInlineAliases(true)
		setApplyResult(null)
		setCurrentStep(1)
	}, [])

	const activeErrorsSheet = applyResult?.errorsSheet ?? preview?.errorsSheet ?? null

	const runPreview = useCallback(
		() => executePreview(inlineAliases, true),
		[executePreview, inlineAliases]
	)

	const rePreviewWithInline = useCallback(
		() => executePreview(inlineAliases, false),
		[executePreview, inlineAliases]
	)

	const openErrorsModal = useCallback(() => {
		errorsDialogRef.current?.handleOpen()
	}, [])

	const closeErrorsModal = useCallback(() => {
		errorsDialogRef.current?.handleClose()
	}, [])

	return {
		errorsDialogRef,
		currentStep,
		setCurrentStep,
		file,
		defaultHardDriveTypeId,
		setDefaultHardDriveTypeId,
		preview,
		inlineAliasMap,
		inlineAliases,
		selectedRowNumbers,
		persistInlineAliases,
		setPersistInlineAliases,
		applyResult,
		activeErrorsSheet,
		isPreviewLoading: previewMutation.isPending,
		isApplying: applyMutation.isPending,
		isSavingAliases: saveAliasesMutation.isPending,
		runPreview,
		rePreviewWithInline,
		openErrorsModal,
		closeErrorsModal,
		handleFileChange,
		handleSelectMapping,
		handleClearMapping,
		handleSaveAliasesAndRePreview,
		handleToggleRow,
		handleToggleAllApplicable,
		handleConfirmApply,
		handleReset
	}
}
