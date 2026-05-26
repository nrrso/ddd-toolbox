import { BpmnModdle, type ModdleElement } from 'bpmn-moddle'
import { TLShapeId } from 'tldraw'
import { ControlType } from '../types/control-types'
import { ProcessGraph, ProcessNode, ProcessEdge } from './types'

const moddle = new BpmnModdle()

export async function buildBpmnModel(graph: ProcessGraph): Promise<ModdleElement> {
  const nodeElementMap = new Map<TLShapeId, ModdleElement>()
  const diShapes: ModdleElement[] = []
  const diEdges: ModdleElement[] = []

  // Create flow node elements for each process node
  const flowElements: ModdleElement[] = []

  for (const node of graph.nodes) {
    const element = createFlowNodeElement(node)
    nodeElementMap.set(node.id, element)
    flowElements.push(element)

    diShapes.push(createDiShape(element, node))
  }

  // Create sequence flows for each edge
  for (const edge of graph.edges) {
    const sourceElement = nodeElementMap.get(edge.sourceId)
    const targetElement = nodeElementMap.get(edge.targetId)
    if (!sourceElement || !targetElement) continue

    const sequenceFlow = moddle.create('bpmn:SequenceFlow', {
      id: sanitizeId(edge.id),
      name: edge.label,
      sourceRef: sourceElement,
      targetRef: targetElement,
    })
    flowElements.push(sequenceFlow)

    diEdges.push(createDiEdge(sequenceFlow, edge))
  }

  // Create lane set if there are lanes
  let laneSet: ModdleElement | undefined
  if (graph.lanes.length > 0) {
    const lanes = graph.lanes.map((lane) => {
      const flowNodeRefs = graph.nodes
        .filter((n) => n.laneId === lane.id)
        .map((n) => nodeElementMap.get(n.id))
        .filter((el): el is ModdleElement => el !== undefined)

      const laneElement = moddle.create('bpmn:Lane', {
        id: sanitizeId(lane.id),
        name: lane.label,
        flowNodeRef: flowNodeRefs,
      })

      const laneBounds = moddle.create('dc:Bounds', {
        x: lane.x,
        y: lane.y,
        width: lane.width,
        height: lane.height,
      })
      diShapes.push(
        moddle.create('bpmndi:BPMNShape', {
          id: `${sanitizeId(lane.id)}_di`,
          bpmnElement: laneElement,
          bounds: laneBounds,
          isHorizontal: true,
        }),
      )

      return laneElement
    })

    laneSet = moddle.create('bpmn:LaneSet', {
      id: 'LaneSet_1',
      lanes,
    })
  }

  // Create process
  const process = moddle.create('bpmn:Process', {
    id: 'Process_1',
    isExecutable: false,
    flowElements,
    laneSets: laneSet ? [laneSet] : undefined,
  })

  // Create DI
  const bpmnPlane = moddle.create('bpmndi:BPMNPlane', {
    id: 'BPMNPlane_1',
    bpmnElement: process,
    planeElement: [...diShapes, ...diEdges],
  })

  const bpmnDiagram = moddle.create('bpmndi:BPMNDiagram', {
    id: 'BPMNDiagram_1',
    plane: bpmnPlane,
  })

  // Create definitions (root element)
  const definitions = moddle.create('bpmn:Definitions', {
    id: 'Definitions_1',
    targetNamespace: 'http://bpmn.io/schema/bpmn',
    rootElements: [process],
    diagrams: [bpmnDiagram],
  })

  return definitions
}

function createFlowNodeElement(node: ProcessNode): ModdleElement {
  switch (node.type) {
    case 'activity':
      return createActivityElement(node)
    case 'subprocess':
      return createSubProcessElement(node)
    case 'control':
      return createControlElement(node)
  }
}

function createActivityElement(node: ProcessNode): ModdleElement {
  const attrs: Record<string, unknown> = {
    id: sanitizeId(node.id),
    name: node.label,
  }

  const documentation = createDocumentation(node)
  if (documentation) {
    attrs.documentation = [documentation]
  }

  return moddle.create('bpmn:UserTask', attrs)
}

function createSubProcessElement(node: ProcessNode): ModdleElement {
  const attrs: Record<string, unknown> = {
    id: sanitizeId(node.id),
    name: node.label,
    triggeredByEvent: false,
  }

  const documentation = createDocumentation(node)
  if (documentation) {
    attrs.documentation = [documentation]
  }

  return moddle.create('bpmn:SubProcess', attrs)
}

function createControlElement(node: ProcessNode): ModdleElement {
  const id = sanitizeId(node.id)
  const documentation = createDocumentation(node)
  const docs = documentation ? [documentation] : undefined

  switch (node.controlType) {
    case ControlType.START:
      return moddle.create('bpmn:StartEvent', { id, name: node.label, documentation: docs })

    case ControlType.ENDE:
      return moddle.create('bpmn:EndEvent', { id, name: node.label, documentation: docs })

    case ControlType.ODER:
      return moddle.create('bpmn:ExclusiveGateway', { id, name: node.label, documentation: docs })

    case ControlType.UND:
      return moddle.create('bpmn:ParallelGateway', { id, name: node.label, documentation: docs })

    case ControlType.NACHRICHT: {
      const msgEventDef = moddle.create('bpmn:MessageEventDefinition', {
        id: `${id}_MessageEventDef`,
      })
      return moddle.create('bpmn:IntermediateThrowEvent', {
        id,
        name: node.label,
        eventDefinitions: [msgEventDef],
        documentation: docs,
      })
    }

    case ControlType.ZEIT: {
      const timerEventDef = moddle.create('bpmn:TimerEventDefinition', {
        id: `${id}_TimerEventDef`,
      })
      return moddle.create('bpmn:IntermediateCatchEvent', {
        id,
        name: node.label,
        eventDefinitions: [timerEventDef],
        documentation: docs,
      })
    }

    case ControlType.WIEDERHOLUNG_BEGINN:
    case ControlType.WIEDERHOLUNG_ENDE:
      return moddle.create('bpmn:IntermediateThrowEvent', { id, name: node.label, documentation: docs })

    default:
      return moddle.create('bpmn:Task', { id, name: node.label, documentation: docs })
  }
}

function createDocumentation(node: ProcessNode): ModdleElement | undefined {
  const sections: string[] = []

  if (node.notes) {
    sections.push(node.notes)
  }

  if (node.backSideData) {
    const checkedEntries = Object.entries(node.backSideData).filter(([, v]) => v)
    if (checkedEntries.length > 0) {
      const items = checkedEntries.map(([key]) => `- ${key.replace('::', ': ')}`).join('\n')
      sections.push(items)
    }
  }

  if (sections.length === 0) return undefined

  return moddle.create('bpmn:Documentation', {
    text: sections.join('\n\n'),
  })
}

// DI helpers

function createDiShape(element: ModdleElement, node: ProcessNode): ModdleElement {
  const bounds = moddle.create('dc:Bounds', {
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
  })

  const attrs: Record<string, unknown> = {
    id: `${sanitizeId(node.id)}_di`,
    bpmnElement: element,
    bounds,
  }

  if (node.type === 'control') {
    const labelBounds = moddle.create('dc:Bounds', {
      x: node.x + node.width + 4,
      y: node.y + node.height / 2 - 10,
      width: node.label.length * 8,
      height: 20,
    })
    attrs.label = moddle.create('bpmndi:BPMNLabel', { bounds: labelBounds })
  }

  return moddle.create('bpmndi:BPMNShape', attrs)
}

function createDiEdge(sequenceFlow: ModdleElement, edge: ProcessEdge): ModdleElement {
  const waypoints = edge.waypoints.map((wp) => moddle.create('dc:Point', { x: wp.x, y: wp.y }))

  return moddle.create('bpmndi:BPMNEdge', {
    id: `${sanitizeId(edge.id)}_di`,
    bpmnElement: sequenceFlow,
    waypoint: waypoints,
  })
}

function sanitizeId(shapeId: TLShapeId): string {
  return shapeId.replace(/[^a-zA-Z0-9_-]/g, '_')
}
