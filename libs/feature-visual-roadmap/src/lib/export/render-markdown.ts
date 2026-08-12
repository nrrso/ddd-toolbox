import { categoryVariant, ORIGIN_LABEL } from '../shapes/shapes-constants'
import { RoadmapModel, RoadmapModelItem } from './roadmap-model'

function realityBadge(row: number, rowLabels: readonly string[]): string {
  return `\`${'▪'.repeat(row + 1)} ${rowLabels[row].toLowerCase()}\``
}

function renderItem(item: RoadmapModelItem, rowLabels: readonly string[]): string {
  const title = item.url !== '' ? `**[${item.title}](${item.url})**` : item.title
  const parts = [title, realityBadge(item.row, rowLabels)]
  if (item.categorySlot != null) {
    parts.push(categoryVariant(item.categorySlot).emoji)
  }
  if (item.needs.length > 0) {
    parts.push(`· needs: ${item.needs.join(', ')}`)
  }
  return `- ${parts.join(' ')}`
}

/**
 * The Now/Next/Later flattening: one section per time column titled with the
 * document's actual labels, items ordered Real-first (concrete work leads)
 * with the on-canvas vertical order as tiebreak, backwards dependencies loud
 * at the top, and the Ideas-zone backlog honest at the bottom.
 */
export function renderMarkdown(model: RoadmapModel): string {
  const lines: string[] = []

  lines.push(`# ${model.title}`)
  lines.push('')

  const itemCount = `${model.items.length} ${model.items.length === 1 ? 'item' : 'items'}`
  const headerParts = [...model.contextNotes, `Exported ${model.exportDate}`, itemCount]
  lines.push(`> ${headerParts.join(' · ')}`)
  lines.push('')

  for (const warning of model.warnings) {
    lines.push(
      `> ⚠️ **${warning.fromTitle}** (${model.columnLabels[warning.fromCol]}) needs **${warning.toTitle}** (${model.columnLabels[warning.toCol]}) — it is scheduled before the thing it depends on.`,
    )
  }
  if (model.warnings.length > 0) lines.push('')

  for (const col of [0, 1, 2]) {
    const heading = col === 0 ? `${ORIGIN_LABEL} / ${model.columnLabels[0]}` : model.columnLabels[col]
    lines.push(`## ${heading}`)
    lines.push('')

    const items = model.items.filter((item) => item.col === col).sort((a, b) => a.row - b.row || a.y - b.y)

    if (items.length === 0) {
      lines.push('_Nothing here yet._')
    } else {
      for (const item of items) {
        lines.push(renderItem(item, model.rowLabels))
      }
    }
    lines.push('')
  }

  lines.push('---')
  lines.push('')
  lines.push('### Legend')
  lines.push('')
  for (const category of model.categories) {
    lines.push(`- ${categoryVariant(category.slot).emoji} ${category.name}`)
  }
  lines.push(
    `- ${realityBadge(0, model.rowLabels)} known work · ${realityBadge(1, model.rowLabels)} clear direction · ${realityBadge(2, model.rowLabels)} big unknowns`,
  )
  lines.push('')

  if (model.unplaced.length > 0) {
    lines.push('### Still brainstorming (not yet placed)')
    lines.push('')
    for (const idea of model.unplaced) {
      lines.push(idea.url !== '' ? `- [${idea.title}](${idea.url})` : `- ${idea.title}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}
