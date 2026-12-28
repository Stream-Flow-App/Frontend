import { CheckCircle2, FileText, Lock, Mail, Shield, ShieldCheck } from 'lucide-react'
import { PageIntro } from '../common/Banner'
import { Card } from '../common/Card'

const SECTIONS = [
  {
    icon: FileText, title: 'Information We Collect',
    text: 'When you use StreamFlow, we may collect personal information such as your name, email address, and profile picture during registration. We also collect usage data to improve our services, such as your listening history, created playlists, and interacted content.',
  },
  {
    icon: Lock, title: 'How We Use Your Data',
    text: 'Your data is primarily used to provide and enhance your experience on StreamFlow. This includes:',
    list: [
      'Personalizing your music recommendations and feed.',
      'Managing your account and processing your artist applications.',
      'Communicating with you about updates, security alerts, and support messages.',
    ],
  },
  {
    icon: ShieldCheck, title: 'Data Security',
    text: 'We implement a variety of security measures to maintain the safety of your personal information. Your data is contained behind secured networks and is only accessible by a limited number of persons who have special access rights to such systems.',
  },
  { icon: Mail, title: 'Contact Us', text: 'If you have any questions regarding this privacy policy, you may contact us via our Support page.' },
]

const Section = ({ icon, title, text, list }) => {
  const Icon = icon
  return (
    <section>
      <h2 className="flex items-center gap-3 mb-3 text-lg sm:text-xl font-bold"><Icon className="w-5 h-5 flex-shrink-0 text-purple-600 dark:text-purple-400" /> {title}</h2>
      <p>{text}</p>
      {list && (
        <ul className="mt-3 space-y-2">
          {list.map((line) => <li key={line} className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0 text-green-700 dark:text-green-400" /> {line}</li>)}
        </ul>
      )}
    </section>
  )
}

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto py-6">
      <PageIntro icon={Shield} title="Privacy Policy">Your privacy is critically important to us. Learn how we collect, use, and protect your data.</PageIntro>
      <Card as="div" className="space-y-8 leading-relaxed text-gray-700 dark:text-gray-300 [&_h2]:text-gray-900 dark:[&_h2]:text-white">
        {SECTIONS.map((section) => <Section key={section.title} {...section} />)}
      </Card>
    </div>
  )
}
