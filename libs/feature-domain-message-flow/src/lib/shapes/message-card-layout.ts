import { Editor, getArrowInfo, Group2d, TLArrowShape } from 'tldraw'
import { getMessageMeta } from './message-arrows'
import {
  MESSAGE_CARD_HEADER_HEIGHT,
  MESSAGE_CARD_MIN_WIDTH,
  MESSAGE_CARD_PAYLOAD_PADDING,
  MESSAGE_CARD_PAYLOAD_ROW_HEIGHT,
} from './shapes-constants'

export interface MessageCardLayout {
  x: number
  y: number
  width: number
  height: number
  headerHeight: number
  isExpanded: boolean
}

/**
 * Computes the message card box in arrow shape space, centered on the native label anchor
 * so the built-in rich text label (the message name) paints exactly over the card's header row.
 * Pass `baseGeometry` when calling from within getGeometry to avoid infinite recursion.
 * Pass `forceExpanded` to lay the card out with its payload visible regardless of the
 * collapsed toggle (used by exports, which have no way to expand the card).
 */
export function getMessageCardLayout(
  editor: Editor,
  shape: TLArrowShape,
  baseGeometry?: Group2d,
  forceExpanded = false,
): MessageCardLayout | null {
  const geometry = baseGeometry ?? (editor.getShapeGeometry(shape) as Group2d)
  const labelGeometry = geometry.children.find((child) => child.isLabel)

  let anchorX: number
  let anchorY: number
  if (labelGeometry != null) {
    const labelBounds = labelGeometry.bounds
    anchorX = labelBounds.center.x
    anchorY = labelBounds.center.y
  } else {
    const info = getArrowInfo(editor, shape)
    if (!info?.isValid) return null
    if ('middle' in info) {
      anchorX = info.middle.x
      anchorY = info.middle.y
    } else {
      anchorX = (info.start.point.x + info.end.point.x) / 2
      anchorY = (info.start.point.y + info.end.point.y) / 2
    }
  }

  const { payload, collapsed } = getMessageMeta(shape)
  const isExpanded = (forceExpanded || !collapsed) && payload.length > 0

  const labelWidth = labelGeometry?.bounds.width ?? 0
  const labelHeight = labelGeometry?.bounds.height ?? 0
  const width = Math.max(MESSAGE_CARD_MIN_WIDTH, labelWidth + 72)
  const headerHeight = Math.max(MESSAGE_CARD_HEADER_HEIGHT, labelHeight + 8)
  const height =
    headerHeight + (isExpanded ? payload.length * MESSAGE_CARD_PAYLOAD_ROW_HEIGHT + MESSAGE_CARD_PAYLOAD_PADDING : 0)

  return {
    x: anchorX - width / 2,
    y: anchorY - headerHeight / 2,
    width,
    height,
    headerHeight,
    isExpanded,
  }
}
