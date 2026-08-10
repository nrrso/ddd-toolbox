import { Editor, StateNode, track } from 'tldraw'
import { Shape, ShapesPanel } from '@ddd-toolbox/shared-canvas'
import { LoadableIcon } from '@ddd-toolbox/ui-loadable-icon'
import { IconName } from 'lucide-react/dynamic'
import { BoundedContextToolUtil } from '../tools/bounded-context-tool-util'

interface ContextShape extends Shape {
  toolId: string
}

const entries: { toolId: string; icon: IconName; tooltip: string }[] = [
  { toolId: BoundedContextToolUtil.id, icon: 'box', tooltip: 'Bounded Context' },
  { toolId: 'arrow', icon: 'spline', tooltip: 'Relationship' },
]

export const ContextsPanel = track(function ContextsPanel() {
  const shapeGroups = [
    {
      id: 'context-mapping',
      shapes: entries.map(
        (entry): ContextShape => ({
          component: <LoadableIcon name={entry.icon} className="[&_svg]:size-6" />,
          tooltip: entry.tooltip,
          toolId: entry.toolId,
          setCurrentTool: (editor: Editor) => {
            editor.setCurrentTool(entry.toolId)
          },
        }),
      ),
    },
  ]

  const isToolSelected = (shape: Shape, currentSelectedTool: StateNode) => {
    return currentSelectedTool.id === (shape as ContextShape).toolId
  }

  return <ShapesPanel shapeGroups={shapeGroups} isToolSelected={isToolSelected} />
})
