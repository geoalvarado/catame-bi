export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return <p className="py-12 text-center text-sm text-[#898781]">{label}</p>
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-[#e1e0d9] bg-[#fcfcfb] px-4 py-3 text-sm text-[#d03b3b]">
      Could not load data: {message}
    </div>
  )
}
