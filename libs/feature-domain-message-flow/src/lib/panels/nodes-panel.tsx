import { Editor, StateNode, track } from 'tldraw'
import { Shape, ShapesPanel } from '@ddd-toolbox/shared-canvas'
import { LoadableIcon } from '@ddd-toolbox/ui-loadable-icon'
import { IconName } from 'lucide-react/dynamic'
import { ActorToolUtil } from '../tools/actor-tool-util'
import { BoundedContextToolUtil } from '../tools/bounded-context-tool-util'
import { SystemToolUtil } from '../tools/system-tool-util'

interface NodeShape extends Shape {
  toolId: string
}

const nodes: { toolId: string; icon: IconName; tooltip: string }[] = [
  { toolId: ActorToolUtil.id, icon: 'user', tooltip: 'Actor' },
  { toolId: BoundedContextToolUtil.id, icon: 'box', tooltip: 'Bounded Context' },
  { toolId: SystemToolUtil.id, icon: 'server', tooltip: 'External System' },
]

export const NodesPanel = track(function NodesPanel() {
  const shapeGroups = [
    {
      id: 'nodes',
      shapes: nodes.map(
        (node): NodeShape => ({
          component: <LoadableIcon name={node.icon} className="[&_svg]:size-6" />,
          tooltip: node.tooltip,
          toolId: node.toolId,
          setCurrentTool: (editor: Editor) => {
            editor.setCurrentTool(node.toolId)
          },
        }),
      ),
    },
  ]

  const isToolSelected = (shape: Shape, currentSelectedTool: StateNode) => {
    return currentSelectedTool.id === (shape as NodeShape).toolId
  }

  return <ShapesPanel shapeGroups={shapeGroups} isToolSelected={isToolSelected} />
})
