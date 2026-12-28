import { Button } from '../common/Button'

export default function OtherDevicePrompt({ song, onContinue, onKeep }) {
  return (
    <div role="status" className="panel !shadow-lg mb-2 px-4 py-2 flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm min-w-0 flex-1 basis-48">
        You listened to <strong className="font-semibold">{song.title}</strong> on another device after this one.
      </p>
      <div className="flex gap-2">
        <Button kind="ghost" onClick={onKeep}>Stay here</Button>
        <Button onClick={onContinue}>Continue</Button>
      </div>
    </div>
  )
}
