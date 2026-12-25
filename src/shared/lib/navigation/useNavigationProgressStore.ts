import { create } from 'zustand'

interface NavigationProgressState {
	pendingPath: string | null
	startNavigation: (path: string) => void
	finishNavigation: () => void
}

export const useNavigationProgressStore = create<NavigationProgressState>(set => ({
	pendingPath: null,
	startNavigation: path => set({ pendingPath: path }),
	finishNavigation: () => set({ pendingPath: null })
}))
