import { Editor, getArrowBindings, TLArrowShape } from 'tldraw'
import { MessageType } from './shapes-constants'

export interface MessageMeta {
  order: number | null
  messageType: MessageType
  payload: string[]
  collapsed: boolean
}

export function getMessageMeta(arrow: TLArrowShape): MessageMeta {
  return {
    order: typeof arrow.meta.order === 'number' ? arrow.meta.order : null,
    messageType: (arrow.meta.messageType as MessageType) ?? 'command',
    payload: Array.isArray(arrow.meta.payload) ? (arrow.meta.payload as string[]) : [],
    collapsed: arrow.meta.collapsed !== false,
  }
}

export function getMessageArrows(editor: Editor): TLArrowShape[] {
  return editor
    .getCurrentPageShapes()
    .filter((shape): shape is TLArrowShape => shape.type === 'arrow')
    .filter((arrow) => {
      const bindings = getArrowBindings(editor, arrow)
      return bindings.start != null && bindings.end != null
    })
}
