import { useState } from 'react'
import { CheckCircle2, Github, HelpCircle, Linkedin, Mail, Send } from 'lucide-react'
import { sendSupportMessage } from '../../api/applications'
import { PageIntro } from '../common/Banner'
import { Button } from '../common/Button'
import { Card, Sign } from '../common/Card'
import { TextArea, TextField } from '../common/Field'
import Notice from '../common/Notice'
import { EmptyState } from '../common/States'

const CONTACTS = [
  { icon: Mail, tone: 'purple', name: 'Email Support', detail: 'zackriver.dev@gmail.com' },
  { icon: Github, name: 'StreamFlow', detail: 'Org GitHub', href: 'https://github.com/Stream-Flow-App' },
  { icon: Github, name: 'Zack River', detail: 'GitHub', href: 'https://github.com/Zack-River' },
  { icon: Linkedin, tone: 'blue', name: 'Abdallah Wageeh', detail: 'LinkedIn', href: 'https://www.linkedin.com/in/labdallah-wageehl/' },
  { icon: Linkedin, tone: 'blue', name: 'Ziad Seleem', detail: 'LinkedIn', href: 'https://www.linkedin.com/in/ziadseleem' },
  { icon: Github, name: 'Ziad Seleem', detail: 'GitHub', href: 'https://github.com/ziad328' },
]

const Contact = ({ icon, tone = 'gray', name, detail, href }) => {
  const Frame = href ? 'a' : 'div'
  return (
    <Frame {...(href && { href, target: '_blank', rel: 'noreferrer' })} className={`panel p-4 sm:p-5 flex items-center gap-4 ${href ? 'transition-colors hover:border-purple-500 dark:hover:border-purple-500' : ''}`}>
      <Sign icon={icon} tone={tone} />
      <span className="min-w-0">
        <span className="block truncate text-sm text-gray-600 dark:text-gray-400">{name}</span>
        <span className="block truncate text-sm font-semibold">{detail}</span>
      </span>
    </Frame>
  )
}

function ContactForm({ onSent }) {
  const [isSending, setIsSending] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    const message = Object.fromEntries(new FormData(event.target))
    setIsSending(true)
    setHasFailed(false)
    try {
      await sendSupportMessage(message)
      onSent()
    } catch {
      setHasFailed(true)
      setIsSending(false)
    }
  }
  return (
    <Card as="form" onSubmit={submit} className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-5">
        <TextField label="Full Name" name="name" autoComplete="name" required />
        <TextField label="Email Address" name="email" type="email" autoComplete="email" required />
      </div>
      <TextField label="Subject" name="subject" placeholder="How do I become an artist?" required />
      <TextArea label="Message" name="message" rows={5} placeholder="Please describe your issue in detail..." required />
      {hasFailed && <Notice kind="error">Failed to send message. Please try again later.</Notice>}
      <Button type="submit" size="lg" full icon={Send} busy={isSending}>{isSending ? 'Sending...' : 'Send Message'}</Button>
    </Card>
  )
}

export default function SupportPage() {
  const [isSent, setIsSent] = useState(false)
  return (
    <div className="max-w-3xl mx-auto py-6">
      <PageIntro icon={HelpCircle} title="How can we help?">Whether you have a question about features, pricing, or anything else, our team is ready to answer all your questions.</PageIntro>
      {isSent
        ? <EmptyState icon={CheckCircle2} tone="green" title="Message Sent!" action={<Button kind="secondary" onClick={() => setIsSent(false)}>Send another message</Button>}>We&apos;ll get back to you as soon as possible.</EmptyState>
        : <ContactForm onSent={() => setIsSent(true)} />}
      <div className="grid sm:grid-cols-2 gap-4 mt-8">{CONTACTS.map((contact) => <Contact key={contact.name + contact.detail} {...contact} />)}</div>
    </div>
  )
}
