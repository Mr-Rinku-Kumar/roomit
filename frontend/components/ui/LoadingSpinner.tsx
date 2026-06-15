// frontend/components/ui/LoadingSpinner.tsx
export default function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center py-12">
      <div className="relative">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <div className="animate-pulse absolute inset-0 flex items-center justify-center">
          <div className="h-2 w-2 bg-primary-600 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}