export default function ListSkeleton({ rows = 4 }) {
  return (
    <div className="card divide-y divide-zinc-200 overflow-hidden">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex justify-between gap-6 px-5 py-4 motion-safe:animate-pulse">
          <div className="w-2/3 space-y-2.5">
            <div className="h-4 w-1/2 rounded bg-zinc-200" />
            <div className="h-3.5 w-full rounded bg-zinc-100" />
            <div className="h-3 w-1/3 rounded bg-zinc-100" />
          </div>
          <div className="space-y-2">
            <div className="ml-auto h-5 w-20 rounded bg-zinc-200" />
            <div className="ml-auto h-5 w-24 rounded-full bg-zinc-100" />
          </div>
        </div>
      ))}
    </div>
  );
}