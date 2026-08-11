import { Geometry2d, HTMLContainer, RecordProps, Rectangle2d, ShapeUtil, T, TLBaseShape, useValue } from 'tldraw'
import { ZONE_SHAPE_TYPE } from './shapes-constants'

export type TLWardleyZoneShape = TLBaseShape<'wardley-zone', { w: number; h: number; title: string; hint: string }>

/**
 * A locked "runway" zone of the guided journey (Purpose, Scope, Users, Needs,
 * Value Chain). Pure furniture: a dashed outline with a title and instruction,
 * click-through so shapes placed inside stay fully interactive.
 */
export class WardleyZoneShapeUtil extends ShapeUtil<TLWardleyZoneShape> {
  static override type = ZONE_SHAPE_TYPE

  static override props: RecordProps<TLWardleyZoneShape> = {
    w: T.number,
    h: T.number,
    title: T.string,
    hint: T.string,
  }

  override getDefaultProps(): TLWardleyZoneShape['props'] {
    return { w: 900, h: 1150, title: '', hint: '' }
  }

  override getGeometry(shape: TLWardleyZoneShape): Geometry2d {
    return new Rectangle2d({ width: shape.props.w, height: shape.props.h, isFilled: false, isLabel: false })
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

  override onTranslateStart(shape: TLWardleyZoneShape) {
    return shape
  }

  override onTranslate(shape: TLWardleyZoneShape) {
    return shape
  }

  override component(shape: TLWardleyZoneShape) {
    const isDarkMode = useValue('is dark mode', () => this.editor.user.getIsDarkMode(), [this.editor])
    const border = isDarkMode ? 'rgba(207, 216, 220, 0.3)' : 'rgba(55, 71, 79, 0.3)'
    const title = isDarkMode ? '#cfd8dc' : '#37474f'
    const hint = isDarkMode ? '#90a4ae' : '#78909c'

    return (
      <HTMLContainer
        style={{
          pointerEvents: 'none',
          width: shape.props.w,
          height: shape.props.h,
          border: `2px dashed ${border}`,
          borderRadius: 16,
        }}
      >
        <div style={{ padding: '24px 28px', fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' }}>
          <div style={{ color: title, fontSize: 30, fontWeight: 700 }}>{shape.props.title}</div>
          <div style={{ color: hint, fontSize: 17, marginTop: 8, maxWidth: 640 }}>{shape.props.hint}</div>
        </div>
      </HTMLContainer>
    )
  }

  override indicator(shape: TLWardleyZoneShape) {
    return <rect width={shape.props.w} height={shape.props.h} rx={16} />
  }
}
