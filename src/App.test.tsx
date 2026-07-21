import { describe, expect, it } from 'vitest'
import { useStudioStore } from './store'

describe('studio store', () => {
  it('selects a workflow without changing the store shape', () => {
    useStudioStore.getState().setSelectedWorkflow('workflow-1')
    expect(useStudioStore.getState().selectedWorkflow).toBe('workflow-1')
    useStudioStore.getState().setSelectedWorkflow(null)
  })
})
