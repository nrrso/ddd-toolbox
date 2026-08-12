import { Editor, uniqueId } from 'tldraw'
import { CARD_SHAPE_TYPE, categoryVariant } from './shapes/shapes-constants'
import { TLRoadmapCardShape } from './shapes/card-shape-util'

export interface RoadmapCategory {
  id: string
  name: string
}

/**
 * Categories live in the document meta (they survive persistence and share
 * links); their palette variant and export emoji come from their position in
 * this list — creation order, zero configuration.
 */
export function getCategories(editor: Editor): RoadmapCategory[] {
  const meta = editor.getDocumentSettings().meta
  const raw = meta['roadmapCategories']
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (entry): entry is { id: string; name: string } =>
      entry != null && typeof entry === 'object' && 'id' in entry && 'name' in entry,
  )
}

export function addCategory(editor: Editor, name: string): RoadmapCategory {
  const category: RoadmapCategory = { id: uniqueId(), name }
  const meta = editor.getDocumentSettings().meta
  const next = [...getCategories(editor), category].map((entry) => ({ id: entry.id, name: entry.name }))
  editor.updateDocumentSettings({ meta: { ...meta, roadmapCategories: next } })
  return category
}

export function categoryIndex(categories: RoadmapCategory[], categoryId: string): number {
  return categories.findIndex((category) => category.id === categoryId)
}

/** Border color / emoji for a category id, by its creation-order palette slot. */
export function variantForCategory(categories: RoadmapCategory[], categoryId: string) {
  const index = categoryIndex(categories, categoryId)
  return index === -1 ? null : categoryVariant(index)
}

export function getRoadmapCards(editor: Editor): TLRoadmapCardShape[] {
  return editor.getCurrentPageShapes().filter((shape): shape is TLRoadmapCardShape => shape.type === CARD_SHAPE_TYPE)
}

/** Categories that at least one card wears — the ones the legend and export show. */
export function getUsedCategories(editor: Editor): RoadmapCategory[] {
  const usedIds = new Set(getRoadmapCards(editor).map((card) => card.props.categoryId))
  return getCategories(editor).filter((category) => usedIds.has(category.id))
}
