import { atom, getArrowBindings, TLArrowShape, TLShapeId, useEditor, useValue } from 'tldraw'
import { toast } from 'sonner'
import { getMessageArrows, getMessageMeta } from '../shapes/message-arrows'

export const $hiddenShapesState = atom<Set<TLShapeId>>('hidden shapes', new Set())
export const $currentStepShapesState = atom<Set<TLShapeId>>('current step shapes', new Set())

type FlowPlayStateProps = {
  isPlaying: boolean
  currentStep: number
  stepsCount: number
  messageArrows: TLArrowShape[]
  appearedShapeIdsPerStep: TLShapeId[][]
}

const defaultState: FlowPlayStateProps = {
  isPlaying: false,
  currentStep: 0,
  stepsCount: 0,
  messageArrows: [],
  appearedShapeIdsPerStep: [],
}

const $flowPlayState = atom<FlowPlayStateProps>('flow play', defaultState)

export interface UseFlowPlayReturn {
  isPlaying: boolean
  currentStep: number
  stepsCount: number
  play: () => void
  stop: () => void
  stepBackward: () => void
  stepForward: () => void
}

export function useFlowPlay(): UseFlowPlayReturn {
  const editor = useEditor()
  const { isPlaying, currentStep } = useValue($flowPlayState)

  const updateHiddenShapes = (hiddenShapeIds: Set<TLShapeId>) => {
    $hiddenShapesState.update(() => hiddenShapeIds)
  }

  const updateState = (state: Partial<FlowPlayStateProps>) => {
    $flowPlayState.update((value) => ({ ...value, ...state }))
  }

  const findMissingOrders = (orders: number[]): number[] => {
    const maxOrder = Math.max(...orders)
    const existingOrders = new Set(orders)
    return Array.from({ length: maxOrder }, (_, i) => i + 1).filter((order) => !existingOrders.has(order))
  }

  const canPlayOrShowError = (messageArrows: TLArrowShape[]): boolean => {
    const orders = messageArrows.map((arrow) => getMessageMeta(arrow).order)

    if (orders.some((order) => order == null)) {
      toast.error('Message flow is incomplete', {
        description: 'Some messages have no order number yet.',
      })
      return false
    }

    const missingOrders = findMissingOrders(orders as number[])
    if (missingOrders.length > 0) {
      toast.error('Message flow is incomplete', {
        description: `The following message numbers are missing: ${missingOrders.join(', ')}`,
      })
      return false
    }
    return true
  }

  const play = () => {
    if ($hiddenShapesState.get().size === 0) {
      const messageArrows = getMessageArrows(editor)
      if (messageArrows.length === 0) return
      if (!canPlayOrShowError(messageArrows)) return

      editor.updateInstanceState({ isReadonly: true })
      updateState({ isPlaying: true, messageArrows: messageArrows })

      const allShapeIds = new Set(editor.getCurrentPageShapeIds().values())
      updateHiddenShapes(allShapeIds)
      stepForward()
    }
  }

  const stop = () => {
    editor.updateInstanceState({ isReadonly: false })
    updateState(defaultState)
    updateHiddenShapes(new Set())
    $currentStepShapesState.update(() => new Set())
  }

  const stepBackward = () => {
    if ($flowPlayState.get().currentStep === 1) return

    const shapeIdsToHide =
      $flowPlayState.get().appearedShapeIdsPerStep[$flowPlayState.get().appearedShapeIdsPerStep.length - 1] ?? []
    updateHiddenShapes(new Set([...$hiddenShapesState.get(), ...shapeIdsToHide]))

    const newAppearedShapeIdsPerStep = $flowPlayState.get().appearedShapeIdsPerStep.slice(0, -1)
    const newCurrentStep = $flowPlayState.get().currentStep - 1
    updateState({
      currentStep: newCurrentStep,
      appearedShapeIdsPerStep: newAppearedShapeIdsPerStep,
    })
    $currentStepShapesState.update(() => new Set(getShapeIdsAtStep(newCurrentStep)))
  }

  const stepForward = () => {
    if ($flowPlayState.get().currentStep === getStepsCount()) return

    const nextStep = $flowPlayState.get().currentStep + 1

    const shapeIdsToShow = getShapeIdsAtStep(nextStep).filter((shapeId) => {
      return $hiddenShapesState.get().has(shapeId)
    })
    updateHiddenShapes(
      new Set([...$hiddenShapesState.get()].filter((hiddenShapeId) => !shapeIdsToShow.includes(hiddenShapeId))),
    )
    updateState({
      currentStep: nextStep,
      appearedShapeIdsPerStep: [...$flowPlayState.get().appearedShapeIdsPerStep, shapeIdsToShow],
    })
    $currentStepShapesState.update(() => new Set(getShapeIdsAtStep(nextStep)))
  }

  const getStepsCount = (): number => {
    return $flowPlayState.get().messageArrows.length
  }

  const getShapeIdsAtStep = (step: number): TLShapeId[] => {
    return $flowPlayState
      .get()
      .messageArrows.filter((arrow) => getMessageMeta(arrow).order === step)
      .map((arrow) => {
        const shapeIds: TLShapeId[] = [arrow.id]
        const bindings = getArrowBindings(editor, arrow)
        if (bindings.start != null) shapeIds.push(bindings.start.toId)
        if (bindings.end != null) shapeIds.push(bindings.end.toId)
        return shapeIds
      })
      .flat()
  }

  return {
    isPlaying,
    currentStep,
    stepsCount: getStepsCount(),
    play,
    stop,
    stepBackward,
    stepForward,
  }
}
