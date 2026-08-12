import {
  createComputedCache,
  DefaultColorStyle,
  DefaultFontFaces,
  Editor,
  FONT_FAMILIES,
  Geometry2d,
  HTMLContainer,
  PlainTextLabel,
  RecordProps,
  Rectangle2d,
  ShapeUtil,
  T,
  TEXT_PROPS,
  TLBaseShape,
  TLDefaultColorStyle,
  useDefaultColorTheme,
  useValue,
} from 'tldraw'
import { LinkIcon } from 'lucide-react'
import { cn } from '@ddd-toolbox/util'
import { cellForPoint, UNANSWERED } from '../cells'
import { $highlightedCell } from '../states/states'
import { getCategories, variantForCategory } from '../categories'
import {
  CARD_FONT_SIZE,
  CARD_H_PADDING,
  CARD_HEIGHT,
  CARD_LINE_HEIGHT,
  CARD_LINK_BADGE_WIDTH,
  CARD_MAX_WIDTH,
  CARD_MIN_WIDTH,
  CARD_SHAPE_TYPE,
} from './shapes-constants'

export type TLRoadmapCardShape = TLBaseShape<
  'roadmap-card',
  {
    text: string
    color: TLDefaultColorStyle
    /** Optional link (e.g. a GitHub issue); '' = none. Shows the link badge. */
    url: string
    /** Category id from the document meta; '' = uncategorized. */
    categoryId: string
    /** Placement-assistant answers; -1 = unanswered. */
    answerFormed: number
    answerBlocked: number
    answerTiming: number
  }
>

const MIN_TEXT_WIDTH = CARD_MIN_WIDTH - 2 * CARD_H_PADDING
const MAX_TEXT_WIDTH = CARD_MAX_WIDTH - 2 * CARD_H_PADDING - CARD_LINK_BADGE_WIDTH
/** Breathing room above+below the label; keeps a single-line card at CARD_HEIGHT. */
const VERTICAL_PADDING = CARD_HEIGHT - Math.ceil(CARD_FONT_SIZE * CARD_LINE_HEIGHT)

interface CardSize {
  width: number
  height: number
  textWidth: number
}

const DEFAULT_CARD_SIZE: CardSize = { width: CARD_MIN_WIDTH, height: CARD_HEIGHT, textWidth: MIN_TEXT_WIDTH }

function measureCardSize(editor: Editor, shape: TLRoadmapCardShape): CardSize {
  const measured = editor.textMeasure.measureText(shape.props.text || ' ', {
    ...TEXT_PROPS,
    fontFamily: FONT_FAMILIES.draw,
    fontSize: CARD_FONT_SIZE,
    lineHeight: CARD_LINE_HEIGHT,
    maxWidth: MAX_TEXT_WIDTH,
  })
  // +1 because measurement floors fractional widths — without it the rendered
  // label can wrap one word earlier than the measured one did
  const textWidth = Math.min(Math.max(Math.ceil(measured.w) + 1, MIN_TEXT_WIDTH), MAX_TEXT_WIDTH)
  const textHeight = Math.max(Math.ceil(measured.h), Math.ceil(CARD_FONT_SIZE * CARD_LINE_HEIGHT))
  const badgeWidth = shape.props.url ? CARD_LINK_BADGE_WIDTH : 0
  return {
    width: 2 * CARD_H_PADDING + badgeWidth + textWidth,
    height: Math.max(CARD_HEIGHT, textHeight + VERTICAL_PADDING),
    textWidth,
  }
}

const cardSizeCache = createComputedCache(
  'roadmap card size',
  (editor: Editor, shape: TLRoadmapCardShape) => {
    // re-measure once the draw font finishes loading
    editor.fonts.trackFontsForShape(shape)
    return measureCardSize(editor, shape)
  },
  { areRecordsEqual: (a, b) => a.props === b.props },
)

/**
 * The idea card — the only placeable shape. A card is "placed" iff its center
 * lies inside the frame plot: there is no placed flag to drift out of sync
 * with dragging, geometry is the single source of truth.
 */
export class RoadmapCardShapeUtil extends ShapeUtil<TLRoadmapCardShape> {
  static override type = CARD_SHAPE_TYPE

  static override props: RecordProps<TLRoadmapCardShape> = {
    text: T.string,
    color: DefaultColorStyle,
    url: T.string,
    categoryId: T.string,
    answerFormed: T.number,
    answerBlocked: T.number,
    answerTiming: T.number,
  }

  override getDefaultProps(): TLRoadmapCardShape['props'] {
    return {
      text: '',
      color: 'black',
      url: '',
      categoryId: '',
      answerFormed: UNANSWERED,
      answerBlocked: UNANSWERED,
      answerTiming: UNANSWERED,
    }
  }

  getCardSize(shape: TLRoadmapCardShape): CardSize {
    return cardSizeCache.get(this.editor, shape.id) ?? DEFAULT_CARD_SIZE
  }

  /** The card's semantic point for cell membership (page space). */
  cardPageCenter(shape: TLRoadmapCardShape): { x: number; y: number } {
    const { width, height } = this.getCardSize(shape)
    return { x: shape.x + width / 2, y: shape.y + height / 2 }
  }

  override getGeometry(shape: TLRoadmapCardShape): Geometry2d {
    const { width, height } = this.getCardSize(shape)
    return new Rectangle2d({ width, height, isFilled: true, isLabel: false })
  }

  override getFontFaces() {
    return [DefaultFontFaces.tldraw_draw.normal.normal]
  }

  override hideSelectionBoundsFg(): boolean {
    return true
  }

  override getText(shape: TLRoadmapCardShape) {
    return shape.props.text
  }

  override canResize(): boolean {
    return false
  }

  override canEdit(): boolean {
    return true
  }

  override onTranslate(_initial: TLRoadmapCardShape, current: TLRoadmapCardShape) {
    const center = this.cardPageCenter(current)
    $highlightedCell.set(cellForPoint(center.x, center.y))
  }

  override onTranslateEnd() {
    // Placed-ness and cell membership are geometric — nothing to record.
    $highlightedCell.set(null)
  }

  override component(shape: TLRoadmapCardShape) {
    const theme = useDefaultColorTheme()
    const isSelected = this.editor.getOnlySelectedShapeId() === shape.id
    const isDarkMode = useValue('is dark mode', () => this.editor.user.getIsDarkMode(), [this.editor])

    const categoryBorder = useValue(
      'category border',
      () => variantForCategory(getCategories(this.editor), shape.props.categoryId)?.border ?? null,
      [this.editor, shape.props.categoryId],
    )

    const labelColor = theme[shape.props.color].fill
    const neutralBorder = isDarkMode ? 'rgba(207, 216, 220, 0.5)' : 'rgba(55, 71, 79, 0.45)'
    const { width, height, textWidth } = this.getCardSize(shape)

    const center = this.cardPageCenter(shape)
    const isUnplaced = cellForPoint(center.x, center.y) == null

    return (
      <HTMLContainer
        className={cn('bg-background flex items-center', isUnplaced && 'roadmap-unplaced')}
        style={{
          pointerEvents: 'all',
          width,
          height,
          borderRadius: 10,
          border: categoryBorder ? `2.5px solid ${categoryBorder}` : `1.5px solid ${neutralBorder}`,
          paddingLeft: CARD_H_PADDING,
          paddingRight: CARD_H_PADDING,
          boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
        }}
      >
        {shape.props.url !== '' && (
          <div
            className="flex shrink-0 items-center justify-center"
            style={{ width: CARD_LINK_BADGE_WIDTH, height, marginLeft: -4 }}
            title={shape.props.url}
          >
            <LinkIcon size={14} color="#3b82f6" />
          </div>
        )}
        {/* PlainTextLabel positions absolutely — scope it to the text area */}
        <div className="relative h-full flex-1">
          <PlainTextLabel
            shapeId={shape.id}
            text={shape.props.text}
            type={shape.type}
            align="start"
            verticalAlign="middle"
            font="draw"
            fontSize={CARD_FONT_SIZE}
            labelColor={labelColor}
            lineHeight={CARD_LINE_HEIGHT}
            isSelected={isSelected}
            textWidth={textWidth}
          />
        </div>
      </HTMLContainer>
    )
  }

  override indicator(shape: TLRoadmapCardShape) {
    const { width, height } = this.getCardSize(shape)
    return <rect width={width} height={height} rx={10} />
  }
}
