'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { adminApproveReview, adminGetReviews, type Review } from '@/lib/api'

export default function ReviewsPage() {
  const { data: session } = useSession()
  const token = (session as any)?.apiToken
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!token) return
    try {
      setReviews((await adminGetReviews(token)).reviews)
      setError('')
    } catch (err: any) {
      setError(err.message || 'Could not load reviews.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  const setApproved = async (id: string, approved: boolean) => {
    try {
      const { review } = await adminApproveReview(token, id, approved)
      setReviews((prev) => prev.map((r) => (r.id === id ? review : r)))
    } catch (err: any) {
      setError(err.message || 'Could not update the review.')
    }
  }

  if (loading) return <div className="h-64 animate-pulse rounded-lg bg-white border border-brand-rule" />

  return (
    <div className="space-y-3">
      <p className="text-sm text-brand-muted">Reviews only show on the website once you approve them.</p>
      {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-status-arch">{error}</div>}
      {reviews.length === 0 && (
        <div className="rounded-lg border border-brand-rule bg-white py-16 text-center text-sm text-brand-muted">
          No reviews yet.
        </div>
      )}
      {reviews.map((r) => (
        <div key={r.id} className="flex flex-wrap items-start gap-4 rounded-lg border border-brand-rule bg-white p-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-brand-black">{r.reviewer_name}</span>
              <span className="text-sm text-brand-muted">{r.rating} / 5</span>
              <Badge variant={r.is_approved ? 'default' : 'secondary'}>{r.is_approved ? 'Approved' : 'Waiting'}</Badge>
            </div>
            {r.product_name && <p className="mt-1 text-xs text-brand-muted">{r.product_name}</p>}
            {r.comment && <p className="mt-2 text-sm text-brand-black">{r.comment}</p>}
          </div>
          <Button size="sm" variant="outline" onClick={() => setApproved(r.id, !r.is_approved)}>
            {r.is_approved ? 'Hide' : 'Approve'}
          </Button>
        </div>
      ))}
    </div>
  )
}
