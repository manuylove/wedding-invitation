import { weddingContent } from './content'
import { getInvitationFromUrl } from './invitations/lib'
import { DressCode, Hero, PersonalMessage, TenYears, Timeline, Transfer, Venue } from './sections'

const PERSONAL_MESSAGE_SECTION_ID = 'personal-message'
const invitation = getInvitationFromUrl(window.location.search)

function App() {
  return (
    <main>
      <Hero
        content={weddingContent.hero}
        invitation={invitation}
        nextSectionId={PERSONAL_MESSAGE_SECTION_ID}
      />
      <PersonalMessage
        content={weddingContent.personalMessage}
        id={PERSONAL_MESSAGE_SECTION_ID}
      />
      <TenYears content={weddingContent.tenYears} />
      <Timeline content={weddingContent.timeline} />
      <Venue content={weddingContent.venue} />
      <Transfer content={weddingContent.transfer} />
      <DressCode content={weddingContent.dressCode} />
    </main>
  )
}

export default App
