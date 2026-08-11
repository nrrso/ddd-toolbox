import { AppMenu as SharedAppMenu, ChangeNameDialog, Menubar as SharedMenubar } from '@ddd-toolbox/shared-canvas'
import {
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@ddd-toolbox/ui'
import { UseDisclosureReturn } from '@ddd-toolbox/util'
import { CopyrightIcon, ExternalLinkIcon } from 'lucide-react'
import { WARDLEY_MAPS_EXAMPLE_URL } from '../constants'

const WardleyAppMenu = ({ newDocument }: { newDocument: () => void }) => (
  <SharedAppMenu newDocument={newDocument} newDocumentLabel="New Wardley Map" exampleHref={WARDLEY_MAPS_EXAMPLE_URL}>
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <CopyrightIcon />
        <span>Credits (CC BY-SA 4.0)</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent>
          <DropdownMenuItem asChild>
            <a href="https://medium.com/wardleymaps" target="_blank" rel="noopener noreferrer">
              Wardley Mapping — Simon Wardley
              <ExternalLinkIcon className="ml-auto" />
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href="https://learnwardleymapping.com" target="_blank" rel="noopener noreferrer">
              Mapping Canvas — Ben Mosior
              <ExternalLinkIcon className="ml-auto" />
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">
              License: CC BY-SA 4.0
              <ExternalLinkIcon className="ml-auto" />
            </a>
          </DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  </SharedAppMenu>
)

const WardleyDocumentDialog = ({ disclosure, isNew }: { disclosure: UseDisclosureReturn; isNew: boolean }) => (
  <ChangeNameDialog mode="document" disclosure={disclosure} isNew={isNew} type="Wardley Map" />
)

const MapDialog = ({
  disclosure,
  isNew,
  onConfirm,
}: {
  disclosure: UseDisclosureReturn
  isNew: boolean
  onConfirm?: (name: string) => void
}) => <ChangeNameDialog mode="page" disclosure={disclosure} isNew={isNew} type="Map" onConfirm={onConfirm} />

export function Menubar() {
  return (
    <SharedMenubar
      AppMenuComponent={WardleyAppMenu}
      ChangeDocumentNameDialogComponent={WardleyDocumentDialog}
      ChangePageNameDialogComponent={MapDialog}
      pagesMenuLabel="Maps"
    />
  )
}
