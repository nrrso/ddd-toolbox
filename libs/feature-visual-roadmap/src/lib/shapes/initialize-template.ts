import { Editor, toRichText } from 'tldraw'
import { FRAME_HEIGHT, FRAME_SHAPE_TYPE, FRAME_WIDTH, LEGEND_SHAPE_TYPE, ZONE_SHAPE_TYPE } from './shapes-constants'
import { getZoneBounds, JOURNEY_STEPS, ZONE_WIDTH } from '../journey/zones-constants'

/**
 * Creates the locked map furniture: the frame, the category legend, and the
 * two journey runway zones, plus editable notes in the Frame zone for the
 * title/audience answers. Idempotent — an existing frame means the document
 * is initialized.
 */
export function initializeTemplate(editor: Editor) {
  const existingShapes = editor.getCurrentPageShapes()
  const frame = existingShapes.find((shape) => shape.type === FRAME_SHAPE_TYPE)
  if (frame) {
    // Documents saved before a frame-geometry change carry the old size; the
    // frame SVG always draws from the current constants, so keep them in sync.
    const props = frame.props as { w: number; h: number }
    if (props.w !== FRAME_WIDTH || props.h !== FRAME_HEIGHT) {
      editor.run(
        () => {
          editor.updateShape({ id: frame.id, type: frame.type, props: { w: FRAME_WIDTH, h: FRAME_HEIGHT } })
        },
        { ignoreShapeLock: true, history: 'ignore' },
      )
    }
    return
  }

  editor.run(() => {
    editor.createShape({
      type: FRAME_SHAPE_TYPE,
      x: 0,
      y: 0,
      isLocked: true,
      props: { w: FRAME_WIDTH, h: FRAME_HEIGHT },
    })

    // The legend lives under the frame's bottom-left corner; it renders
    // nothing until a card wears a category.
    editor.createShape({
      type: LEGEND_SHAPE_TYPE,
      x: 0,
      y: FRAME_HEIGHT + 24,
      isLocked: true,
    })

    for (const step of JOURNEY_STEPS) {
      if (step.id !== 'frame' && step.id !== 'ideas') continue
      const bounds = getZoneBounds(step.id)
      editor.createShape({
        type: ZONE_SHAPE_TYPE,
        x: bounds.x,
        y: bounds.y,
        isLocked: true,
        props: { w: bounds.width, h: bounds.height, title: step.title, hint: step.hint },
      })

      // The Frame step captures title and audience in free text — seed two notes
      if (step.id === 'frame') {
        editor.createShape({
          type: 'note',
          x: bounds.x + ZONE_WIDTH / 2 - 220,
          y: bounds.y + 220,
          props: { richText: toRichText(''), size: 'm' },
        })
        editor.createShape({
          type: 'note',
          x: bounds.x + ZONE_WIDTH / 2 + 20,
          y: bounds.y + 220,
          props: { richText: toRichText(''), size: 'm' },
        })
      }
    }
  })

  goToRoadmap(editor, false)
}

export function goToRoadmap(editor: Editor, animate = true) {
  const bounds = getZoneBounds('roadmap')
  editor.zoomToBounds(bounds, {
    inset: 40,
    animation: animate ? { duration: 500 } : undefined,
  })
}
