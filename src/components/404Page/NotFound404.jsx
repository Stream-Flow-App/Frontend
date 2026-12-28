import { Compass } from 'lucide-react'
import { PageIntro } from '../common/Banner'
import { Button } from '../common/Button'

export default function NotFound404() {
  return (
    <div className="py-16 text-center">
      <PageIntro icon={Compass} title="404: Page Not Found">The page you&apos;re looking for doesn&apos;t exist or has been moved.</PageIntro>
      <Button to="/">Go Home</Button>
    </div>
  )
}
