import { useEffect, useState } from 'react'
import { request } from '../../lib/api'

type Notif = { id: string; message: string; createdAt: string; read: boolean }

export default function NotificationsTab() {
  const [items, setItems] = useState<Notif[]>([])
  useEffect(() => { request('/api/notifications').then(setItems) }, [])
  return (
    <div className="space-y-2">
      {items.map(n => (
        <div key={n.id} className="card p-3 flex justify-between">
          <div>
            <div>{n.message}</div>
            <div className="text-xs text-gray-500">{new Date(n.createdAt).toLocaleString()}</div>
          </div>
          {!n.read && <span className="text-secondary">●</span>}
        </div>
      ))}
      {items.length===0 && <div className="text-center text-gray-500">No notifications</div>}
    </div>
  )
}


