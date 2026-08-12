import { Editor, StateNode, track } from 'tldraw'
import { Shape, ShapesPanel } from '@ddd-toolbox/shared-canvas'
import { LoadableIcon } from '@ddd-toolbox/ui-loadable-icon'
import { IconName } from 'lucide-react/dynamic'
import { RoadmapCardToolUtil } from '../tools/card-tool-util'

interface RoadmapShape extends Shape {
  toolId: string
}

const entries: { toolId: string; icon: IconName; tooltip: string }[] = [
  { toolId: RoadmapCardToolUtil.id, icon: 'sticky-note', tooltip: 'Idea card' },
  { toolId: 'arrow', icon: 'move-up-right', tooltip: 'Needs arrow' },
]

export const CardsPanel = track(function CardsPanel() {
  const shapeGroups = [
    {
      id: 'visual-roadmap',
      shapes: entries.map(
        (entry): RoadmapShape => ({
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
    return currentSelectedTool.id === (shape as RoadmapShape).toolId
  }

  return <ShapesPanel shapeGroups={shapeGroups} isToolSelected={isToolSelected} />
})
