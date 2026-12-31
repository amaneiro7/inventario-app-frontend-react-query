import { useCallback, useRef, useState } from 'react'
import { validateImportExcelFile } from '@/entities/deviceImport/domain/value-object/ImportExcelFile'

export function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function useUploadPreviewStep(onFileChange: (file: File | null) => void) {
	const inputRef = useRef<HTMLInputElement>(null)
	const [isDragOver, setIsDragOver] = useState(false)
	const [fileError, setFileError] = useState<string | null>(null)

	const selectFile = useCallback(
		(candidate: File | null) => {
			if (!candidate) {
				setFileError(null)
				onFileChange(null)
				return
			}
			const validationError = validateImportExcelFile(candidate)
			if (validationError) {
				setFileError(validationError)
				return
			}
			setFileError(null)
			onFileChange(candidate)
		},
		[onFileChange]
	)

	const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
		event.preventDefault()
		setIsDragOver(true)
	}, [])

	const handleDragLeave = useCallback(() => {
		setIsDragOver(false)
	}, [])

	const handleDrop = useCallback(
		(event: React.DragEvent<HTMLDivElement>) => {
			event.preventDefault()
			setIsDragOver(false)
			const droppedFile = event.dataTransfer.files?.[0] ?? null
			selectFile(droppedFile)
		},
		[selectFile]
	)

	const openFilePicker = useCallback(() => {
		inputRef.current?.click()
	}, [])

	return {
		inputRef,
		isDragOver,
		fileError,
		selectFile,
		handleDragOver,
		handleDragLeave,
		handleDrop,
		openFilePicker
	}
}
