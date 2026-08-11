import { Editor, StateNode, track } from 'tldraw'
import { Shape, ShapesPanel } from '@ddd-toolbox/shared-canvas'
import { LoadableIcon } from '@ddd-toolbox/ui-loadable-icon'
import { IconName } from 'lucide-react/dynamic'
import { WardleyComponentToolUtil, WardleyNeedToolUtil, WardleyUserToolUtil } from '../tools/node-tool-utils'

interface WardleyShape extends Shape {
  toolId: string
}

const entries: { toolId: string; icon: IconName; tooltip: string }[] = [
  { toolId: WardleyUserToolUtil.id, icon: 'user-round', tooltip: 'User' },
  { toolId: WardleyNeedToolUtil.id, icon: 'circle-dot', tooltip: 'User Need' },
  { toolId: WardleyComponentToolUtil.id, icon: 'circle', tooltip: 'Component' },
  { toolId: 'arrow', icon: 'spline', tooltip: 'Needs line' },
]

export const NodesPanel = track(function NodesPanel() {
  const shapeGroups = [
    {
      id: 'wardley-maps',
      shapes: entries.map(
        (entry): WardleyShape => ({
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
    return currentSelectedTool.id === (shape as WardleyShape).toolId
  }

  return <ShapesPanel shapeGroups={shapeGroups} isToolSelected={isToolSelected} />
})
