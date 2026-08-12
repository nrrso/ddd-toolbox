import { renderMarkdown } from './render-markdown'
import { RoadmapModel, RoadmapModelItem } from './roadmap-model'

function item(overrides: Partial<RoadmapModelItem>): RoadmapModelItem {
  return { title: 'Idea', url: '', col: 0, row: 0, y: 0, categorySlot: null, needs: [], ...overrides }
}

function model(overrides: Partial<RoadmapModel>): RoadmapModel {
  return {
    title: 'Test Roadmap',
    contextNotes: [],
    exportDate: '2026-08-12',
    columnLabels: ['Immediate future', 'Near future', 'Distant future'],
    rowLabels: ['Real', 'Realistic', 'Visionary'],
    items: [],
    categories: [],
    warnings: [],
    unplaced: [],
    ...overrides,
  }
}

describe('renderMarkdown', () => {
  it('titles sections with the actual column labels, merging the origin into the first', () => {
    const markdown = renderMarkdown(model({ columnLabels: ['Q3', 'Q4', '2027'] }))
    expect(markdown).toContain('## Now / Q3')
    expect(markdown).toContain('## Q4')
    expect(markdown).toContain('## 2027')
  })

  it('orders items Real-first with canvas Y as tiebreak', () => {
    const markdown = renderMarkdown(
      model({
        items: [
          item({ title: 'Visionary thing', row: 2 }),
          item({ title: 'Lower real thing', row: 0, y: 200 }),
          item({ title: 'Upper real thing', row: 0, y: 100 }),
        ],
      }),
    )
    const visionary = markdown.indexOf('Visionary thing')
    const lower = markdown.indexOf('Lower real thing')
    const upper = markdown.indexOf('Upper real thing')
    expect(upper).toBeLessThan(lower)
    expect(lower).toBeLessThan(visionary)
  })

  it('renders linked, categorized, dependent items per spec', () => {
    const markdown = renderMarkdown(
      model({
        items: [
          item({
            title: 'LaTeX Support',
            url: 'https://example.com/issues/131',
            col: 1,
            row: 1,
            categorySlot: 0,
            needs: ['ImageElement'],
          }),
        ],
        categories: [{ name: 'needs core dev', slot: 0 }],
      }),
    )
    expect(markdown).toContain(
      '- **[LaTeX Support](https://example.com/issues/131)** `▪▪ realistic` 🔵 · needs: ImageElement',
    )
    expect(markdown).toContain('- 🔵 needs core dev')
  })

  it('opens with a warning callout for backwards dependencies', () => {
    const markdown = renderMarkdown(
      model({
        warnings: [{ fromTitle: 'Now thing', toTitle: 'Later thing', fromCol: 0, toCol: 2 }],
      }),
    )
    const callout = markdown.indexOf('⚠️ **Now thing** (Immediate future) needs **Later thing** (Distant future)')
    const firstSection = markdown.indexOf('## Now /')
    expect(callout).toBeGreaterThan(-1)
    expect(callout).toBeLessThan(firstSection)
  })

  it('lists unplaced ideas in the brainstorming appendix', () => {
    const markdown = renderMarkdown(
      model({
        unplaced: [
          { title: 'Wild idea', url: '' },
          { title: 'Tracked idea', url: 'https://x.test' },
        ],
      }),
    )
    expect(markdown).toContain('### Still brainstorming (not yet placed)')
    expect(markdown).toContain('- Wild idea')
    expect(markdown).toContain('- [Tracked idea](https://x.test)')
  })

  it('omits the appendix when everything is placed and survives an empty roadmap', () => {
    const markdown = renderMarkdown(model({}))
    expect(markdown).not.toContain('Still brainstorming')
    expect(markdown).toContain('_Nothing here yet._')
    expect(markdown).toContain('# Test Roadmap')
  })

  it('includes context notes, date, and item count in the header line', () => {
    const markdown = renderMarkdown(
      model({ contextNotes: ['Obsidian-Excalidraw plugin', 'For contributors'], items: [item({})] }),
    )
    expect(markdown).toContain('> Obsidian-Excalidraw plugin · For contributors · Exported 2026-08-12 · 1 item')
  })
})
