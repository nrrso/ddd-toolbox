import { Editor, TLNoteShape, TLShapeId } from 'tldraw'
import { cellForPoint } from '../cells'
import { getCategories, getRoadmapCards } from '../categories'
import { getEdgeEnds } from '../shapes/needs-edge-shape-util'
import { frameLabel, TLRoadmapFrameShape } from '../shapes/frame-shape-util'
import { CARD_SHAPE_TYPE, DEFAULT_COL_LABELS, DEFAULT_ROW_LABELS, FRAME_SHAPE_TYPE } from '../shapes/shapes-constants'
import { getZoneBounds } from '../journey/zones-constants'

export interface RoadmapModelItem {
  title: string
  url: string
  col: number
  row: number
  /** Page-space Y — the ordering tiebreak users control by nudging cards. */
  y: number
  /** Palette slot of the category (creation order), or null. */
  categorySlot: number | null
  /** Titles of the cards this item needs. */
  needs: string[]
}

export interface RoadmapModelWarning {
  fromTitle: string
  toTitle: string
  fromCol: number
  toCol: number
}

export interface RoadmapModel {
  title: string
  /** Free-text notes from the Frame step (audience/context), non-empty only. */
  contextNotes: string[]
  /** ISO date of the export. */
  exportDate: string
  columnLabels: [string, string, string]
  rowLabels: [string, string, string]
  items: RoadmapModelItem[]
  /** Categories worn by at least one card, in creation order. */
  categories: { name: string; slot: number }[]
  warnings: RoadmapModelWarning[]
  unplaced: { title: string; url: string }[]
}

function cardTitle(text: string): string {
  const trimmed = text.trim()
  return trimmed === '' ? 'Untitled idea' : trimmed
}

/**
 * Flattens the canvas into the export's intermediate model: a pure reading of
 * card positions, edges, labels, and categories. Rendering (markdown today,
 * Slack/CSV tomorrow) happens in separate renderers over this model.
 */
export function buildRoadmapModel(editor: Editor): RoadmapModel {
  const shapes = editor.getCurrentPageShapes()
  const frame = shapes.find((shape) => shape.type === FRAME_SHAPE_TYPE) as TLRoadmapFrameShape | undefined

  const columnLabels = [0, 1, 2].map((index) =>
    frameLabel(frame?.props.colLabels ?? [], index, DEFAULT_COL_LABELS),
  ) as [string, string, string]
  const rowLabels = [0, 1, 2].map((index) => frameLabel(frame?.props.rowLabels ?? [], index, DEFAULT_ROW_LABELS)) as [
    string,
    string,
    string,
  ]

  const categories = getCategories(editor)
  const slotById = new Map(categories.map((category, index) => [category.id, index]))

  // Needs edges: dependent (start) → dependency (end)
  const needsByCardId = new Map<TLShapeId, TLShapeId[]>()
  for (const shape of shapes) {
    if (shape.type !== 'arrow') continue
    const { fromId, toId } = getEdgeEnds(editor, shape as Parameters<typeof getEdgeEnds>[1])
    if (!fromId || !toId) continue
    if (editor.getShape(fromId)?.type !== CARD_SHAPE_TYPE || editor.getShape(toId)?.type !== CARD_SHAPE_TYPE) continue
    needsByCardId.set(fromId, [...(needsByCardId.get(fromId) ?? []), toId])
  }

  const cards = getRoadmapCards(editor)
  const titleById = new Map(cards.map((card) => [card.id, cardTitle(card.props.text)]))

  const items: RoadmapModelItem[] = []
  const unplaced: { title: string; url: string }[] = []
  const cellById = new Map<TLShapeId, { col: number; row: number } | null>()

  for (const card of cards) {
    const bounds = editor.getShapePageBounds(card.id)
    const cell = bounds ? cellForPoint(bounds.center.x, bounds.center.y) : null
    cellById.set(card.id, cell)

    if (cell == null) {
      unplaced.push({ title: cardTitle(card.props.text), url: card.props.url })
      continue
    }

    items.push({
      title: cardTitle(card.props.text),
      url: card.props.url,
      col: cell.col,
      row: cell.row,
      y: bounds?.center.y ?? 0,
      categorySlot: slotById.get(card.props.categoryId) ?? null,
      needs: (needsByCardId.get(card.id) ?? []).map((id) => titleById.get(id) ?? 'Untitled idea'),
    })
  }

  const warnings: RoadmapModelWarning[] = []
  for (const [fromId, toIds] of needsByCardId) {
    const fromCell = cellById.get(fromId)
    if (fromCell == null) continue
    for (const toId of toIds) {
      const toCell = cellById.get(toId)
      if (toCell == null) continue
      if (fromCell.col < toCell.col) {
        warnings.push({
          fromTitle: titleById.get(fromId) ?? 'Untitled idea',
          toTitle: titleById.get(toId) ?? 'Untitled idea',
          fromCol: fromCell.col,
          toCol: toCell.col,
        })
      }
    }
  }

  const usedSlots = new Set(items.flatMap((item) => (item.categorySlot != null ? [item.categorySlot] : [])))
  const usedCategories = categories
    .map((category, slot) => ({ name: category.name, slot }))
    .filter((category) => usedSlots.has(category.slot))

  return {
    title: editor.getDocumentSettings().name.trim() || 'Visual Roadmap',
    contextNotes: getFrameNotes(editor),
    exportDate: new Date().toISOString().slice(0, 10),
    columnLabels,
    rowLabels,
    items,
    categories: usedCategories,
    warnings,
    unplaced,
  }
}

/** Non-empty note texts inside the Frame zone (title/audience free text). */
function getFrameNotes(editor: Editor): string[] {
  const frameZone = getZoneBounds('frame')
  return editor
    .getCurrentPageShapes()
    .filter((shape): shape is TLNoteShape => shape.type === 'note')
    .filter((note) => {
      const bounds = editor.getShapePageBounds(note.id)
      return bounds != null && frameZone.containsPoint(bounds.center)
    })
    .sort((a, b) => a.x - b.x)
    .map((note) => editor.getShapeUtil(note).getText(note)?.trim() ?? '')
    .filter((text) => text !== '')
}
