import { Editor, TLArrowShape } from 'tldraw'
import { getMessageArrows, getMessageMeta } from './message-arrows'

export function findNextOrder(existingOrders: number[]): number {
  const sortedOrders = [...new Set(existingOrders)].sort((a, b) => a - b)

  for (let i = 0; i < sortedOrders.length; i++) {
    if (sortedOrders[i] !== i + 1) {
      return i + 1 // Return the first missing number
    }
  }

  return sortedOrders.length + 1 // If no missing number, return the next number
}

export function assignInitialOrder(editor: Editor, arrow: TLArrowShape): void {
  if (getMessageMeta(arrow).order != null) return

  const existingOrders = getMessageArrows(editor)
    .filter((messageArrow) => messageArrow.id !== arrow.id)
    .map((messageArrow) => getMessageMeta(messageArrow).order)
    .filter((order): order is number => order != null)

  editor.updateShape({
    id: arrow.id,
    type: arrow.type,
    meta: { order: findNextOrder(existingOrders) },
  })
}

export function setOrder(editor: Editor, arrow: TLArrowShape, newOrder: number): void {
  if (!Number.isInteger(newOrder) || newOrder < 1) return

  const oldOrder = getMessageMeta(arrow).order
  if (newOrder === oldOrder) return

  const messageArrows = getMessageArrows(editor)
  const arrowWithSameOrder = messageArrows.find(
    (messageArrow) => getMessageMeta(messageArrow).order === newOrder && messageArrow.id !== arrow.id,
  )

  if (arrowWithSameOrder == null) {
    editor.updateShape({ id: arrow.id, type: arrow.type, meta: { order: newOrder } })
    return
  }

  editor.updateShapes(
    messageArrows
      .filter((messageArrow) => {
        if (messageArrow.id === arrow.id) return true
        const currentOrder = getMessageMeta(messageArrow).order
        if (currentOrder == null) return false
        return currentOrder >= newOrder && (oldOrder == null || newOrder > oldOrder || currentOrder < oldOrder)
      })
      .map((messageArrow) => ({
        id: messageArrow.id,
        type: messageArrow.type,
        meta: {
          order: messageArrow.id === arrow.id ? newOrder : (getMessageMeta(messageArrow).order as number) + 1,
        },
      })),
  )
}
