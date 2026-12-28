'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import EnquiryTable from '@/components/cms/EnquiryTable'
import { getEnquiries, updateEnquiryStatus, type Enquiry } from '@/lib/api'

export default function EnquiriesPage() {
  const { data: session } = useSession()
  const token = (session as any)?.apiToken
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!token) return
    try {
      setEnquiries(await getEnquiries(token))
      setError('')
    } catch (err: any) {
      setError(err.message || 'Could not load enquiries.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  const handleStatusChange = async (id: string, status: Enquiry['status']) => {
    if (status === 'unread') return
    try {
      const updated = await updateEnquiryStatus(token, id, status)
      setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)))
    } catch (err: any) {
      setError(err.message || 'Could not update the enquiry.')
    }
  }

  return (
    <div className="space-y-5">
      {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-status-arch">{error}</div>}
      {loading ? (
        <div className="h-64 animate-pulse rounded-lg bg-white border border-brand-rule" />
      ) : (
        <EnquiryTable enquiries={enquiries} onStatusChange={handleStatusChange} />
      )}
    </div>
  )
}
