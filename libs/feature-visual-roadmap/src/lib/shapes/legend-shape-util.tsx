import {
  Geometry2d,
  HTMLContainer,
  RecordProps,
  Rectangle2d,
  ShapeUtil,
  SvgExportContext,
  T,
  TLBaseShape,
  useValue,
} from 'tldraw'
import { getUsedCategories, RoadmapCategory } from '../categories'
import { categoryVariant, LEGEND_SHAPE_TYPE } from './shapes-constants'

export type TLRoadmapLegendShape = TLBaseShape<'roadmap-legend', { w: number }>

const ROW_HEIGHT = 30
const HEADER_HEIGHT = 34
const PADDING = 14

function legendHeight(count: number): number {
  return count === 0 ? 1 : HEADER_HEIGHT + count * ROW_HEIGHT + PADDING
}

/**
 * The auto-generated category legend: a locked shape whose content derives
 * reactively from the document's categories and their usage. Invisible while
 * no card wears a category. Being a real shape, it rides into PNG/SVG exports
 * with no special casing.
 */
export class RoadmapLegendShapeUtil extends ShapeUtil<TLRoadmapLegendShape> {
  static override type = LEGEND_SHAPE_TYPE

  static override props: RecordProps<TLRoadmapLegendShape> = {
    w: T.number,
  }

  override getDefaultProps(): TLRoadmapLegendShape['props'] {
    return { w: 340 }
  }

  override getGeometry(shape: TLRoadmapLegendShape): Geometry2d {
    const count = getUsedCategories(this.editor).length
    return new Rectangle2d({ width: shape.props.w, height: legendHeight(count), isFilled: false, isLabel: false })
  }

  override canResize(): boolean {
    return false
  }

  override canEdit(): boolean {
    return false
  }

  override canBind(): boolean {
    return false
  }

  override hideRotateHandle(): boolean {
    return true
  }

  override hideSelectionBoundsFg(): boolean {
    return true
  }

  override onTranslateStart(shape: TLRoadmapLegendShape) {
    return shape
  }

  override onTranslate(shape: TLRoadmapLegendShape) {
    return shape
  }

  override component(shape: TLRoadmapLegendShape) {
    const isDarkMode = useValue('is dark mode', () => this.editor.user.getIsDarkMode(), [this.editor])
    const usedCategories = useValue('used categories', () => getUsedCategories(this.editor), [this.editor])

    if (usedCategories.length === 0) return null

    return (
      <HTMLContainer
        style={{ pointerEvents: 'none', width: shape.props.w, height: legendHeight(usedCategories.length) }}
      >
        <svg width={shape.props.w} height={legendHeight(usedCategories.length)} style={{ overflow: 'visible' }}>
          <LegendSvg
            categories={usedCategories}
            slotOf={(category) => this.slotOf(category)}
            width={shape.props.w}
            isDarkMode={isDarkMode}
          />
        </svg>
      </HTMLContainer>
    )
  }

  override toSvg(shape: TLRoadmapLegendShape, ctx: SvgExportContext) {
    const usedCategories = getUsedCategories(this.editor)
    if (usedCategories.length === 0) return <g />
    return (
      <LegendSvg
        categories={usedCategories}
        slotOf={(category) => this.slotOf(category)}
        width={shape.props.w}
        isDarkMode={ctx.isDarkMode}
      />
    )
  }

  override indicator(shape: TLRoadmapLegendShape) {
    const count = getUsedCategories(this.editor).length
    return <rect width={shape.props.w} height={legendHeight(count)} rx={10} />
  }

  /** Palette slot = position in the full creation-order list, not the used subset. */
  private slotOf(category: RoadmapCategory): number {
    const meta = this.editor.getDocumentSettings().meta
    const raw = meta['roadmapCategories']
    if (!Array.isArray(raw)) return 0
    const index = raw.findIndex((entry) => (entry as { id?: string })?.id === category.id)
    return index === -1 ? 0 : index
  }
}

function LegendSvg({
  categories,
  slotOf,
  width,
  isDarkMode,
}: {
  categories: RoadmapCategory[]
  slotOf: (category: RoadmapCategory) => number
  width: number
  isDarkMode: boolean
}) {
  const line = isDarkMode ? '#cfd8dc' : '#37474f'
  const faint = isDarkMode ? 'rgba(207, 216, 220, 0.25)' : 'rgba(55, 71, 79, 0.25)'
  const fontFamily = 'Inter, ui-sans-serif, system-ui, sans-serif'
  const height = legendHeight(categories.length)

  return (
    <g>
      <rect x={0} y={0} width={width} height={height} rx={10} fill="none" stroke={faint} />
      <text x={PADDING} y={HEADER_HEIGHT - 10} fill={line} fontSize={15} fontWeight={700} fontFamily={fontFamily}>
        Legend
      </text>
      {categories.map((category, index) => {
        const variant = categoryVariant(slotOf(category))
        const y = HEADER_HEIGHT + index * ROW_HEIGHT + ROW_HEIGHT / 2
        return (
          <g key={category.id}>
            <rect
              x={PADDING}
              y={y - 8}
              width={26}
              height={16}
              rx={5}
              fill="none"
              stroke={variant.border}
              strokeWidth={2.5}
            />
            <text x={PADDING + 36} y={y + 5} fill={line} fontSize={14} fontFamily={fontFamily}>
              {category.name}
            </text>
          </g>
        )
      })}
    </g>
  )
}
