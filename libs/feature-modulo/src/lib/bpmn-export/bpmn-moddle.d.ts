declare module 'bpmn-moddle' {
  export interface ModdleElement {
    $type: string
    [key: string]: unknown
  }

  export interface SerializationResult {
    xml: string
  }

  export class BpmnModdle {
    constructor()
    create(type: string, attrs?: Record<string, unknown>): ModdleElement
    toXML(element: ModdleElement, options?: { format?: boolean }): Promise<SerializationResult>
  }
}
