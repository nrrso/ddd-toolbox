import { Editor } from 'tldraw'
import { toast } from 'sonner'
import { buildRoadmapModel } from './roadmap-model'
import { renderMarkdown } from './render-markdown'

export async function copyRoadmapMarkdown(editor: Editor) {
  const markdown = renderMarkdown(buildRoadmapModel(editor))
  try {
    await navigator.clipboard.writeText(markdown)
    toast.success('Roadmap copied as markdown')
  } catch {
    toast.error('Could not access the clipboard — try the download instead.')
  }
}

export function downloadRoadmapMarkdown(editor: Editor) {
  const model = buildRoadmapModel(editor)
  const markdown = renderMarkdown(model)
  const blob = new Blob([markdown], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${model.title.replace(/[^\p{L}\p{N}\- ]/gu, '').trim() || 'roadmap'}.md`
  anchor.click()
  URL.revokeObjectURL(url)
}
