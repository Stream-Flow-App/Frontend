import { Mic2, ShieldCheck, Users } from 'lucide-react'
import { Banner } from '../common/Banner'
import { Button } from '../common/Button'
import { Card, Sign } from '../common/Card'
import { CardTitle, Note, SectionTitle } from '../common/Text'

const ROLES = [
  { icon: Users, tone: 'purple', name: 'Listeners', text: 'Create an account to browse millions of songs, build playlists, and discover new underground artists before they blow up.' },
  { icon: Mic2, tone: 'red', name: 'Artists', text: 'Apply to become a verified artist. Gain access to the exclusive Artist Dashboard, upload your tracks, and track real-time listen hours and analytics.' },
  { icon: ShieldCheck, tone: 'blue', name: 'Moderators', text: 'Our dedicated team of moderators review artist applications and ensure all uploaded content meets our community guidelines and audio standards.' },
]

export default function LandingPage() {
  return (
    <div className="space-y-12">
      <Banner big title="Welcome to StreamFlow" note="The next generation of music streaming. Designed for listeners to discover, and for artists to thrive." className="px-6 py-14 sm:py-20 text-center">
        <div className="mt-8 flex flex-wrap justify-center gap-3 sm:gap-4">
          <Button to="/" size="lg">Start Listening</Button>
          <Button to="/apply-artist" kind="outline" size="lg">Apply as Artist</Button>
        </div>
      </Banner>

      <section>
        <SectionTitle note="Everything you need to know about our platform ecosystem." className="mb-6">How It Works</SectionTitle>
        <div className="grid md:grid-cols-3 gap-4 lg:gap-5">
          {ROLES.map(({ icon, tone, name, text }) => (
            <Card key={name} as="article">
              <Sign icon={icon} tone={tone} size="lg" className="mb-4" />
              <CardTitle className="mb-2">{name}</CardTitle>
              <Note>{text}</Note>
            </Card>
          ))}
        </div>
      </section>

      <Card className="py-10 text-center">
        <h2 className="text-xl sm:text-2xl font-bold">Ready to share your sound with the world?</h2>
        <Note className="mt-3 mb-6 max-w-2xl mx-auto">We are currently accepting applications for new artists. Submit your portfolio, social links, and a short bio. Our moderation team reviews applications within 48 hours.</Note>
        <Button to="/apply-artist" size="lg">Submit Artist Application</Button>
      </Card>
    </div>
  )
}
