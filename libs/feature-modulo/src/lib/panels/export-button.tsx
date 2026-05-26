import { useState } from 'react'
import { useEditor } from 'tldraw'
import { Download, Check, Loader2 } from 'lucide-react'
import { useDocumentName } from '@ddd-toolbox/shared-canvas'
import { toast } from 'sonner'
import { exportBpmn } from '../bpmn-export/export-trigger'

export function ExportButton() {
  const editor = useEditor()
  const { documentName } = useDocumentName()
  const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle')

  const handleExport = async () => {
    const shapes = editor.getCurrentPageShapes()
    if (shapes.length === 0) {
      toast.warning('Keine Shapes auf der Leinwand zum Exportieren.')
      return
    }

    setState('loading')
    try {
      const fileName = documentName || 'process'
      await exportBpmn(editor, fileName)
      setState('success')
      setTimeout(() => setState('idle'), 1500)
    } catch {
      setState('idle')
      toast.error('BPMN-Export fehlgeschlagen.')
    }
  }

  const icon =
    state === 'loading' ? (
      <Loader2 size={15} strokeWidth={2} className="animate-spin" />
    ) : state === 'success' ? (
      <Check size={15} strokeWidth={2} />
    ) : (
      <Download size={15} strokeWidth={2} />
    )

  return (
    <button
      title="BPMN Export"
      onClick={handleExport}
      disabled={state === 'loading'}
      className="border-border/40 bg-background text-foreground hover:bg-muted focus-visible:ring-primary/50 flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium shadow-md transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-60"
    >
      {icon}
      <span>BPMN</span>
    </button>
  )
}
