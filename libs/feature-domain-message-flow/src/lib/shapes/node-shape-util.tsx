import { Geometry2d, Rectangle2d, ShapeUtil, TLBaseShape, TLDefaultColorStyle } from 'tldraw'

export type TLNodeShape<Type extends string> = TLBaseShape<Type, { text: string; color: TLDefaultColorStyle }>

export abstract class NodeShapeUtil<Type extends string> extends ShapeUtil<TLNodeShape<Type>> {
  override getGeometry(): Geometry2d {
    return new Rectangle2d({
      width: this.getWidth(),
      height: this.getHeight(),
      isFilled: true,
      isLabel: false,
    })
  }

  override hideSelectionBoundsFg(_shape: TLNodeShape<any>): boolean {
    return true
  }

  override getText(shape: TLNodeShape<any>) {
    return shape.props.text
  }

  override canResize(_shape: TLNodeShape<any>): boolean {
    return false
  }

  override canEdit(_shape: TLNodeShape<any>): boolean {
    return true
  }

  override indicator(_shape: TLNodeShape<any>) {
    return <rect width={this.getWidth()} height={this.getHeight()} />
  }

  abstract getWidth(): number

  abstract getHeight(): number
}
