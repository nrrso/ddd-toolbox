import { AppMenu as SharedAppMenu, ChangeNameDialog, Menubar as SharedMenubar } from '@ddd-toolbox/shared-canvas'
import { UseDisclosureReturn } from '@ddd-toolbox/util'
import { CONTEXT_MAPPING_EXAMPLE_URL } from '../constants'

const ContextMapAppMenu = ({ newDocument }: { newDocument: () => void }) => (
  <SharedAppMenu
    newDocument={newDocument}
    newDocumentLabel="New Context Map"
    exampleHref={CONTEXT_MAPPING_EXAMPLE_URL}
  />
)

const ContextMapDocumentDialog = ({ disclosure, isNew }: { disclosure: UseDisclosureReturn; isNew: boolean }) => (
  <ChangeNameDialog mode="document" disclosure={disclosure} isNew={isNew} type="Context Map" />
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
      AppMenuComponent={ContextMapAppMenu}
      ChangeDocumentNameDialogComponent={ContextMapDocumentDialog}
      ChangePageNameDialogComponent={MapDialog}
      pagesMenuLabel="Maps"
    />
  )
}
