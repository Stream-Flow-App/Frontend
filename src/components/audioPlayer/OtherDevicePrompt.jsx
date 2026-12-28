export default function OtherDevicePrompt({ song, onContinue, onKeep }) {
  return (
    <div role="status" className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg rounded-2xl mb-2 px-4 py-2 flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm min-w-0 flex-1 basis-48">
        You listened to <strong className="font-semibold">{song.title}</strong> on another device after this one.
      </p>
      <div className="flex gap-2">
        <button onClick={onKeep} className="text-sm px-3 min-h-[44px] rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
          Stay here
        </button>
        <button onClick={onContinue} className="text-sm font-medium px-4 min-h-[44px] rounded-full bg-purple-600 hover:bg-purple-700 text-white">
          Continue
        </button>
      </div>
    </div>
  )
}
