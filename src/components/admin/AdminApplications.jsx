import { useState } from 'react'
import { CheckCircle2, ExternalLink, X, Check } from 'lucide-react'
import { fetchApplications, reviewApplication } from '../../api/applications'
import { useLoad } from '../../hooks/useLoad'
import { idOf } from '../../utils/idOf'
import { reasonOf } from '../../utils/libraryUtils'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import ConfirmModal from '../common/ConfirmModal'
import { PageLoader } from '../common/Loading'
import { Avatar } from '../common/Picture'
import { EmptyState, ErrorState } from '../common/States'
import { CardTitle, Note, SectionTitle } from '../common/Text'

const PORTFOLIO = [['soundcloud', 'SoundCloud'], ['spotify', 'Spotify'], ['youtube', 'YouTube']]
const SOCIAL = [['instagram', 'Instagram'], ['twitter', 'Twitter / X']]

const Box = ({ title, children }) => (
  <div className="rounded-xl p-4 bg-gray-50 dark:bg-white/5">
    <h4 className="mb-2 font-sans text-sm font-semibold tracking-normal">{title}</h4>
    {children}
  </div>
)

const Links = ({ title, names, links = {}, none }) => {
  const given = names.filter(([key]) => links[key])
  return (
    <Box title={title}>
      {given.length === 0 && <Note>{none}</Note>}
      {given.map(([key, name]) => (
        <div key={key}><Button kind="text" size="sm" icon={ExternalLink} href={links[key]} target="_blank" rel="noreferrer">{name}</Button></div>
      ))}
    </Box>
  )
}

const Application = ({ application, onReview }) => {
  const { user, bio, portfolioLinks, socialLinks } = application
  return (
    <Card as="article" className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar of={user} />
          <div className="min-w-0">
            <CardTitle>{user.name}</CardTitle>
            <Note className="break-words">@{user.username} • {user.email}</Note>
          </div>
        </div>
        <div className="flex gap-3">
          <Button kind="dangerSoft" icon={X} onClick={() => onReview('rejected')} className="flex-1 md:flex-none">Reject</Button>
          <Button icon={Check} onClick={() => onReview('approved')} className="flex-1 md:flex-none">Approve</Button>
        </div>
      </div>
      <Box title="Artist Bio"><p className="text-sm leading-relaxed whitespace-pre-wrap text-gray-700 dark:text-gray-300">{bio}</p></Box>
      <div className="grid md:grid-cols-2 gap-4">
        <Links title="Portfolio Links" names={PORTFOLIO} links={portfolioLinks} none="No portfolio links provided" />
        <Links title="Social Media" names={SOCIAL} links={socialLinks} none="No social links provided" />
      </div>
    </Card>
  )
}

export default function AdminApplications() {
  const { data: applications, setData, error, reload } = useLoad(fetchApplications, 'The applications could not be loaded.')
  const [reviewing, setReviewing] = useState(null) // { application, status }
  if (error) return <ErrorState onRetry={reload}>{error}</ErrorState>
  if (!applications) return <PageLoader />
  if (applications.length === 0) return <EmptyState icon={CheckCircle2} tone="green" title="All caught up!">There are no applications to review.</EmptyState>

  const isApproval = reviewing?.status === 'approved'
  const name = <b>{reviewing?.application.user.name}</b>
  const review = async (notes) => {
    const { application, status } = reviewing
    try {
      await reviewApplication(idOf(application), status, isApproval ? undefined : notes)
      showSuccessToast(`Application ${status}`)
      setData(applications.filter((other) => other !== application))
    } catch (reason) {
      showErrorToast(reasonOf(reason, 'Failed to review application'))
      reload() // somebody else may have answered it
    }
    setReviewing(null)
  }

  return (
    <div className="space-y-6">
      <SectionTitle>Artist Applications ({applications.length})</SectionTitle>
      {applications.map((application) => <Application key={idOf(application)} application={application} onReview={(status) => setReviewing({ application, status })} />)}
      {reviewing && (
        <ConfirmModal
          title={isApproval ? 'Approve Application' : 'Reject Application'}
          confirmText={isApproval ? 'Approve' : 'Reject'}
          isDangerous={!isApproval}
          askReason={!isApproval}
          onConfirm={review}
          onClose={() => setReviewing(null)}
        >
          {isApproval ? <>{name} becomes an artist right away.</> : <>Reject the application of {name}? They get a message and may apply again.</>}
        </ConfirmModal>
      )}
    </div>
  )
}
