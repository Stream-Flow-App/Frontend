import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Clock, Mic2 } from 'lucide-react'
import { fetchMyApplication, sendApplication } from '../../api/applications'
import { useAuth } from '../../context/useAuth'
import { useLoad } from '../../hooks/useLoad'
import { reasonOf } from '../../utils/libraryUtils'
import { showErrorToast } from '../../utils/toast'
import { PageIntro } from '../common/Banner'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { TextArea, TextField } from '../common/Field'
import { PageLoader } from '../common/Loading'
import Notice from '../common/Notice'
import { EmptyState, ErrorState } from '../common/States'
import { CardTitle, Note } from '../common/Text'

const EMPTY = { bio: '', portfolioLinks: { soundcloud: '', spotify: '', youtube: '' }, socialLinks: { instagram: '', twitter: '' } }

const LINKS = {
  portfolioLinks: [
    { key: 'soundcloud', label: 'SoundCloud Profile / Track', placeholder: 'https://soundcloud.com/your-artist-name' },
    { key: 'spotify', label: 'Spotify Artist URI / Link', placeholder: 'https://open.spotify.com/artist/...' },
    { key: 'youtube', label: 'YouTube Channel', placeholder: 'https://youtube.com/c/your-channel' },
  ],
  socialLinks: [
    { key: 'instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/your-handle' },
    { key: 'twitter', label: 'Twitter / X URL', placeholder: 'https://twitter.com/your-handle' },
  ],
}

const Step = ({ number, title, note, children }) => (
  <section className="space-y-4">
    <div>
      <CardTitle className="flex items-center gap-3">
        <span className="w-8 h-8 flex items-center justify-center flex-shrink-0 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm">{number}</span>
        {title}
      </CardTitle>
      {note && <Note className="mt-2">{note}</Note>}
    </div>
    {children}
  </section>
)

export default function ArtistApplicationForm() {
  const { user } = useAuth()
  const { data, error, reload } = useLoad(loadApplication, 'Your application could not be loaded.')
  const [form, setForm] = useState(EMPTY)
  const [isSending, setIsSending] = useState(false)

  // After a refusal, the form starts with what was sent
  const last = data?.application
  useEffect(() => {
    if (last?.status === 'rejected') setForm({ bio: last.bio || '', portfolioLinks: { ...EMPTY.portfolioLinks, ...last.portfolioLinks }, socialLinks: { ...EMPTY.socialLinks, ...last.socialLinks } })
  }, [last])

  if (user.role !== 'user') return <Navigate to="/" replace />
  if (error) return <ErrorState onRetry={reload}>{error}</ErrorState>
  if (!data) return <PageLoader />
  if (last?.status === 'pending') {
    return (
      <EmptyState icon={Clock} tone="yellow" title="Application Under Review" action={<Button to="/">Return to Dashboard</Button>}>
        Our moderation team is reviewing your profile and portfolio. This usually takes 24-48 hours.
      </EmptyState>
    )
  }

  const submit = async (event) => {
    event.preventDefault()
    setIsSending(true)
    try {
      await sendApplication(form)
      await reload()
    } catch (reason) {
      showErrorToast(reasonOf(reason, 'Network error. Please try again.'))
    }
    setIsSending(false)
  }
  const links = (group) => LINKS[group].map(({ key, ...field }) => (
    <TextField key={key} type="url" {...field} value={form[group][key] || ''} onChange={(e) => setForm({ ...form, [group]: { ...form[group], [key]: e.target.value } })} />
  ))

  return (
    <div className="max-w-3xl mx-auto py-6">
      <PageIntro icon={Mic2} title="Apply as an Artist">Join our community of creators and share your music with the world.</PageIntro>
      {last?.status === 'rejected' && (
        <Notice kind="error" className="mb-6">
          <b className="block">Application Not Approved</b>
          {last.reviewNotes || 'Your previous application was not approved. Please update your details and try again.'}
        </Notice>
      )}
      <Card as="form" onSubmit={submit} className="space-y-8">
        <Step number="1" title="Artist Bio">
          <TextArea label="Tell us about yourself and your music journey (Min. 20 characters) *" rows={4} minLength={20} required placeholder="I am an electronic music producer from..." value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </Step>
        <Step number="2" title="Portfolio & Demos" note="Provide at least one link to your previous work so we can verify your authenticity.">{links('portfolioLinks')}</Step>
        <Step number="3" title="Social Verification">{links('socialLinks')}</Step>
        <div className="flex justify-end"><Button type="submit" size="lg" busy={isSending} className="w-full sm:w-auto">{isSending ? 'Submitting...' : 'Submit Application'}</Button></div>
      </Card>
    </div>
  )
}

/** In an object, because "never applied" is an answer too. */
async function loadApplication() {
  return { application: await fetchMyApplication() }
}
