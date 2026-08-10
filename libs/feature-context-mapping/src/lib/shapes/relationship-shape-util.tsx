import { Children, cloneElement, isValidElement, ReactElement } from 'react'
import { ArrowShapeUtil as DefaultArrowShapeUtil, SvgExportContext, TLArrowShape } from 'tldraw'
import { RelationshipDecorations, RelationshipDecorationsSvg } from './relationship-decorations'

/**
 * Replaces tldraw's built-in arrow so every drawn connection is a context-map
 * relationship: an undirected line whose notation is painted from its meta.
 */
export class RelationshipShapeUtil extends DefaultArrowShapeUtil {
  override canEdit(): boolean {
    return false
  }

  override component(shape: TLArrowShape) {
    return (
      <>
        {super.component(shape)}
        <RelationshipDecorations editor={this.editor} shape={shape} />
      </>
    )
  }

  override toSvg(shape: TLArrowShape, ctx: SvgExportContext) {
    // Relationships never carry a text label (canEdit is false), but the base
    // arrow export always emits its label element, which produces an invalid
    // negative-size foreignObject for empty labels — keep only the line.
    let base = super.toSvg(shape, ctx)
    if (isValidElement(base)) {
      const [line] = Children.toArray((base.props as { children?: React.ReactNode }).children)
      base = cloneElement(base as ReactElement<{ children?: React.ReactNode }>, {}, line)
    }

    return (
      <>
        {base}
        <RelationshipDecorationsSvg editor={this.editor} shape={shape} isDarkMode={ctx.isDarkMode} />
      </>
    )
  }
}
