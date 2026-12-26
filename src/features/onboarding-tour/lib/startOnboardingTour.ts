import type { DriveStep } from 'driver.js'
import {
	filterAvailableTourSteps,
	markWelcomeTourSeen,
	TOUR_DEFINITIONS,
	type TourId
} from '../model/tourRegistry'

export interface StartOnboardingTourOptions {
	userId?: string | null
}

/**
 * Carga de forma diferida `driver.js` y sus estilos, y ejecuta el tour indicado
 * omitiendo automáticamente los pasos cuyo elemento no esté visible en pantalla.
 */
export async function startOnboardingTour(
	tourId: TourId,
	options?: StartOnboardingTourOptions
): Promise<boolean> {
	const definition = TOUR_DEFINITIONS[tourId]
	const steps = filterAvailableTourSteps(definition.steps)

	if (steps.length === 0) {
		return false
	}

	const activeDialog =
		typeof document !== 'undefined'
			? (steps
					.map(step => (step.element ? document.querySelector(step.element) : null))
					.find(el => el?.closest('dialog[open]'))
					?.closest('dialog[open]') ?? null)
			: null

	const normalizedSteps: DriveStep[] = activeDialog
		? steps.map(step => (step.element ? step : { ...step, element: activeDialog }))
		: steps

	const [{ driver }] = await Promise.all([
		import('driver.js'),
		import('driver.js/dist/driver.css'),
		import('../ui/onboardingTour.css')
	])

	let handleDialogCancel: ((event: Event) => void) | null = null

	const driverInstance = driver({
		showProgress: true,
		allowClose: true,
		smoothScroll: true,
		popoverClass: 'inventory-driver-popover',
		nextBtnText: 'Siguiente',
		prevBtnText: 'Anterior',
		doneBtnText: 'Finalizar',
		progressText: '{{current}} de {{total}}',
		steps: normalizedSteps,
		onDestroyed: () => {
			if (activeDialog && handleDialogCancel) {
				activeDialog.removeEventListener('cancel', handleDialogCancel, true)
			}
			if (tourId === 'welcome') {
				markWelcomeTourSeen(options?.userId)
			}
		}
	})

	if (activeDialog) {
		handleDialogCancel = (event: Event) => {
			event.preventDefault()
			driverInstance.destroy()
		}
		activeDialog.addEventListener('cancel', handleDialogCancel, true)
	}

	driverInstance.drive()
	return true
}
