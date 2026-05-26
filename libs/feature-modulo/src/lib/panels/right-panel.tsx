import { ExportButton } from './export-button'
import { DetailPanel } from './detail-panel'

export function RightPanel() {
  return (
    <div className="absolute top-16 right-4 z-[300] flex flex-col items-end gap-2">
      <ExportButton />
      <DetailPanel />
    </div>
  )
}
