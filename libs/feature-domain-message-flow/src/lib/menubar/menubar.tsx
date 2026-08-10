import { AppMenu as SharedAppMenu, ChangeNameDialog, Menubar as SharedMenubar } from '@ddd-toolbox/shared-canvas'
import { UseDisclosureReturn } from '@ddd-toolbox/util'
import { DOMAIN_MESSAGE_FLOW_EXAMPLE_URL } from '../constants'

const FlowAppMenu = ({ newDocument }: { newDocument: () => void }) => (
  <SharedAppMenu
    newDocument={newDocument}
    newDocumentLabel="New Message Flow"
    exampleHref={DOMAIN_MESSAGE_FLOW_EXAMPLE_URL}
  />
)

const FlowDocumentDialog = ({ disclosure, isNew }: { disclosure: UseDisclosureReturn; isNew: boolean }) => (
  <ChangeNameDialog mode="document" disclosure={disclosure} isNew={isNew} type="Message Flow" />
)

const ScenarioDialog = ({
  disclosure,
  isNew,
  onConfirm,
}: {
  disclosure: UseDisclosureReturn
  isNew: boolean
  onConfirm?: (name: string) => void
}) => <ChangeNameDialog mode="page" disclosure={disclosure} isNew={isNew} type="Scenario" onConfirm={onConfirm} />

export function Menubar() {
  return (
    <SharedMenubar
      AppMenuComponent={FlowAppMenu}
      ChangeDocumentNameDialogComponent={FlowDocumentDialog}
      ChangePageNameDialogComponent={ScenarioDialog}
      pagesMenuLabel="Scenarios"
    />
  )
}
