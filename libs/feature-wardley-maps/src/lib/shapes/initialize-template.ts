import { Editor, toRichText } from 'tldraw'
import { FRAME_SHAPE_TYPE, ZONE_SHAPE_TYPE, FRAME_WIDTH, FRAME_HEIGHT } from './shapes-constants'
import { getZoneBounds, JOURNEY_STEPS, ZONE_WIDTH } from '../journey/zones-constants'

/**
 * Creates the locked map furniture: the frame and the five journey runway
 * zones, plus one editable note in Purpose and Scope for their free-text
 * answers. Idempotent — an existing frame means the document is initialized.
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

    for (const step of JOURNEY_STEPS) {
      if (step.id === 'map') continue
      const bounds = getZoneBounds(step.id)
      editor.createShape({
        type: ZONE_SHAPE_TYPE,
        x: bounds.x,
        y: bounds.y,
        isLocked: true,
        props: { w: bounds.width, h: bounds.height, title: step.title, hint: step.hint },
      })

      // Purpose and Scope are answered in free text — seed one editable note each
      if (step.id === 'purpose' || step.id === 'scope') {
        editor.createShape({
          type: 'note',
          x: bounds.x + ZONE_WIDTH / 2 - 100,
          y: bounds.y + 220,
          props: {
            richText: toRichText(''),
            size: 'm',
          },
        })
      }
    }
  })

  goToMap(editor, false)
}

export function goToMap(editor: Editor, animate = true) {
  const bounds = getZoneBounds('map')
  editor.zoomToBounds(bounds, {
    inset: 40,
    animation: animate ? { duration: 500 } : undefined,
  })
}
