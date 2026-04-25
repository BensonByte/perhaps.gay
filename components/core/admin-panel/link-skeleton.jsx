export default function LinkSkeleton() {
  return (
    <div className="flex items-center gap-3 p-3 rounded-md border border-gray-200 bg-white">
      <div className="w-4 h-4 bg-gray-100 rounded animate-pulse" />
      <div className="w-8 h-8 bg-gray-100 rounded animate-pulse" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
        <div className="h-3 w-48 bg-gray-100 rounded animate-pulse" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-6 w-12 bg-gray-100 rounded animate-pulse" />
        <div className="w-6 h-6 bg-gray-100 rounded animate-pulse" />
      </div>
    </div>
  );
}
