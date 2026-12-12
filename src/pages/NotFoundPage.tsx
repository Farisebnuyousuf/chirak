import { LinkButton } from '@/components/Button'
import { EmptyState } from '@/components/EmptyState'

export function NotFoundPage() {
  return (
    <div className="py-8">
      <EmptyState
        title="Page not found"
        action={<LinkButton to="/">Back to Chirak</LinkButton>}
      >
        The page you are looking for does not exist. It may have moved, or the
        link may be mistyped.
      </EmptyState>
    </div>
  )
}
