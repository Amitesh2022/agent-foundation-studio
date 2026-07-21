import { create } from 'zustand'

type StudioState = {
  selectedWorkflow: string | null
  setSelectedWorkflow: (id: string | null) => void
}

export const useStudioStore = create<StudioState>((set) => ({
  selectedWorkflow: null,
  setSelectedWorkflow: (selectedWorkflow) => set({ selectedWorkflow }),
}))
