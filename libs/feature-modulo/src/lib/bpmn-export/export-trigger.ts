import { BpmnModdle } from 'bpmn-moddle'
import { Editor } from 'tldraw'
import { extractProcessGraph } from './graph-extractor'
import { buildBpmnModel } from './bpmn-model-builder'

const moddle = new BpmnModdle()

export async function exportBpmn(editor: Editor, fileName: string): Promise<void> {
  const graph = extractProcessGraph(editor)
  const definitions = await buildBpmnModel(graph)
  const { xml } = await moddle.toXML(definitions, { format: true })

  const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `${fileName}.bpmn`
  link.click()

  URL.revokeObjectURL(url)
}
