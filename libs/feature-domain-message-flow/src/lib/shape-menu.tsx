import { Editor, TLShape } from 'tldraw'
import { MenuActionGroup, ShapeMenu as SharedShapeMenu } from '@ddd-toolbox/shared-canvas'
import { ActorShapeUtil } from './shapes/actor-shape-util'
import { BoundedContextShapeUtil } from './shapes/bounded-context-shape-util'
import { SystemShapeUtil } from './shapes/system-shape-util'
import { ActorToolUtil } from './tools/actor-tool-util'
import { BoundedContextToolUtil } from './tools/bounded-context-tool-util'
import { SystemToolUtil } from './tools/system-tool-util'
import { MessageMenu } from './shape-menu/message-menu'

const NODE_SHAPE_TYPES = [ActorShapeUtil.type, BoundedContextShapeUtil.type, SystemShapeUtil.type]

function placeConnectedNode(toolId: string) {
  return (editor: Editor, selectedShape: TLShape) => {
    editor.selectNone()
    editor.setCurrentTool(toolId, { initiatorShapeId: selectedShape.id })
  }
}

export function NodeShapeMenu() {
  const handleArrowClick = (editor: Editor, selectedShape: TLShape) => {
    editor.selectNone()
    editor.setHintingShapes([selectedShape])
    editor.setCurrentTool('clicked-arrow')
  }

  const actionGroups: MenuActionGroup[] = [
    {
      id: 'nodes',
      actions: [
        { icon: 'user', tooltip: 'Send message to new Actor', onClick: placeConnectedNode(ActorToolUtil.id) },
        {
          icon: 'box',
          tooltip: 'Send message to new Bounded Context',
          onClick: placeConnectedNode(BoundedContextToolUtil.id),
        },
        { icon: 'server', tooltip: 'Send message to new System', onClick: placeConnectedNode(SystemToolUtil.id) },
      ],
    },
  ]

  return (
    <>
      <SharedShapeMenu
        onArrowClick={handleArrowClick}
        actionGroups={actionGroups}
        showOnShapeTypes={NODE_SHAPE_TYPES}
      />
      <MessageMenu />
    </>
  )
}
