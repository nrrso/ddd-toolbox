import { Menubar as SharedMenubar, AppMenu as SharedAppMenu, ChangeNameDialog } from '@ddd-toolbox/shared-canvas'
import { UseDisclosureReturn } from '@ddd-toolbox/util'
import { MODULO_EXAMPLE_URL } from '../../constants-index'

const ModuloAppMenu = ({ newDocument }: { newDocument: () => void }) => (
  <SharedAppMenu newDocument={newDocument} newDocumentLabel="New Modulo Process" exampleHref={MODULO_EXAMPLE_URL} />
)

const ModuloDocumentDialog = ({ disclosure, isNew }: { disclosure: UseDisclosureReturn; isNew: boolean }) => (
  <ChangeNameDialog mode="document" disclosure={disclosure} isNew={isNew} type="Modulo Process" />
)

const PageDialog = ({
  disclosure,
  isNew,
}: {
  disclosure: UseDisclosureReturn
  isNew: boolean
  onConfirm?: (name: string) => void
}) => <ChangeNameDialog mode="page" type="Page" disclosure={disclosure} isNew={isNew} />

export function Menubar() {
  return (
    <SharedMenubar
      AppMenuComponent={ModuloAppMenu}
      ChangeDocumentNameDialogComponent={ModuloDocumentDialog}
      ChangePageNameDialogComponent={PageDialog}
    />
  )
}
