import { ToolBar as SharedToolBar } from '@ddd-toolbox/shared-canvas'

// The relationship entry in the shapes panel activates the arrow tool,
// so it is hidden from the generic toolbar to avoid a duplicate.
export function ToolBar() {
  return <SharedToolBar hiddenTools={['arrow']} />
}
