import { Box, Editor, TLShapeId } from 'tldraw'
import { Cell, cellForPoint, centerForCell } from '../cells'
import { getRoadmapCards } from '../categories'
import { TLRoadmapCardShape } from '../shapes/card-shape-util'
import { CARD_HEIGHT } from '../shapes/shapes-constants'

function cardCellCenter(editor: Editor, card: TLRoadmapCardShape): Cell | null {
  const bounds = editor.getShapePageBounds(card.id)
  if (!bounds) return null
  return cellForPoint(bounds.center.x, bounds.center.y)
}

/**
 * A card is placed iff its center lies inside the frame plot — geometric, no
 * flag to drift. Everything still outside (the Ideas cloud) is unplaced.
 */
export function getUnplacedCards(editor: Editor): TLRoadmapCardShape[] {
  return getRoadmapCards(editor)
    .filter((card) => cardCellCenter(editor, card) == null)
    .sort((a, b) => a.y - b.y || a.x - b.x)
}

export function getPlacedCards(editor: Editor): TLRoadmapCardShape[] {
  return getRoadmapCards(editor).filter((card) => cardCellCenter(editor, card) != null)
}

/**
 * Glides the card to the suggested cell. Cards already living in the cell fan
 * the newcomer out vertically around the cell center so suggestions never
 * stack pills on top of each other.
 */
export function placeCardInCell(editor: Editor, cardId: TLShapeId, cell: Cell) {
  const card = editor.getShape<TLRoadmapCardShape>(cardId)
  if (!card) return

  const occupants = getPlacedCards(editor).filter((other) => {
    if (other.id === cardId) return false
    const otherCell = cardCellCenter(editor, other)
    return otherCell != null && otherCell.col === cell.col && otherCell.row === cell.row
  }).length

  // 0 → center, then alternate below/above with growing distance
  const step = Math.ceil((occupants + 1) / 2) * (CARD_HEIGHT + 18)
  const offsetY = occupants === 0 ? 0 : occupants % 2 === 1 ? step : -step

  const center = centerForCell(cell.col, cell.row)
  const bounds = editor.getShapePageBounds(cardId)
  const width = bounds?.width ?? 0
  const height = bounds?.height ?? 0

  editor.markHistoryStoppingPoint('place_card')
  editor.animateShapes(
    [{ id: card.id, type: card.type, x: center.x - width / 2, y: center.y - height / 2 + offsetY }],
    { animation: { duration: 400 } },
  )
}

/** Pans (keeping zoom) so the card is comfortably in view. */
export function panToCard(editor: Editor, cardId: TLShapeId) {
  const bounds = editor.getShapePageBounds(cardId)
  if (!bounds) return
  const inflated = new Box(bounds.x - 300, bounds.y - 200, bounds.width + 600, bounds.height + 400)
  editor.zoomToBounds(inflated, {
    targetZoom: editor.getZoomLevel(),
    animation: { duration: 350 },
  })
}
