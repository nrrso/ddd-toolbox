import { useEditor } from 'tldraw'
import { AppMenu as SharedAppMenu, ChangeNameDialog, Menubar as SharedMenubar } from '@ddd-toolbox/shared-canvas'
import { DropdownMenuItem, DropdownMenuSeparator } from '@ddd-toolbox/ui'
import { UseDisclosureReturn } from '@ddd-toolbox/util'
import { ClipboardCopyIcon, CopyrightIcon, DownloadIcon, ExternalLinkIcon } from 'lucide-react'
import { VISUAL_ROADMAP_EXAMPLE_URL } from '../constants'
import { copyRoadmapMarkdown, downloadRoadmapMarkdown } from '../export/deliver'

const RoadmapAppMenu = ({ newDocument }: { newDocument: () => void }) => {
  const editor = useEditor()

  return (
    <SharedAppMenu newDocument={newDocument} newDocumentLabel="New Roadmap" exampleHref={VISUAL_ROADMAP_EXAMPLE_URL}>
      <DropdownMenuItem onClick={() => copyRoadmapMarkdown(editor)}>
        <ClipboardCopyIcon />
        <span>Copy as Markdown</span>
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => downloadRoadmapMarkdown(editor)}>
        <DownloadIcon />
        <span>Download Markdown</span>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem asChild>
        <a href="https://www.youtube.com/watch?v=3Qt9WbkcGa4" target="_blank" rel="noopener noreferrer">
          <CopyrightIcon />
          <span>Technique: Zsolt Viczián</span>
          <ExternalLinkIcon className="ml-auto" />
        </a>
      </DropdownMenuItem>
    </SharedAppMenu>
  )
}

const RoadmapDocumentDialog = ({ disclosure, isNew }: { disclosure: UseDisclosureReturn; isNew: boolean }) => (
  <ChangeNameDialog mode="document" disclosure={disclosure} isNew={isNew} type="Roadmap" />
)

const RoadmapPageDialog = ({
  disclosure,
  isNew,
  onConfirm,
}: {
  disclosure: UseDisclosureReturn
  isNew: boolean
  onConfirm?: (name: string) => void
}) => <ChangeNameDialog mode="page" disclosure={disclosure} isNew={isNew} type="Roadmap" onConfirm={onConfirm} />

export function Menubar() {
  return (
    <SharedMenubar
      AppMenuComponent={RoadmapAppMenu}
      ChangeDocumentNameDialogComponent={RoadmapDocumentDialog}
      ChangePageNameDialogComponent={RoadmapPageDialog}
      pagesMenuLabel="Roadmaps"
    />
  )
}
