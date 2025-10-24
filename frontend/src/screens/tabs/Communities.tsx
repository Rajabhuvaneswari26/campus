import { useEffect, useState } from 'react'
import { request } from '../../lib/api'

type Community = { id: string; name: string; type: string; description?: string; coverUrl?: string; isOfficial: boolean }

export default function Communities() {
  const [communities, setCommunities] = useState<Community[]>([])
  const [name, setName] = useState('')
  const [type, setType] = useState('General')
  const [description, setDescription] = useState('')

  useEffect(() => { request('/api/communities').then(setCommunities) }, [])

  async function createCommunity() {
    const c = await request('/api/communities', { method: 'POST', body: JSON.stringify({ name, type, description }) })
    setCommunities(prev => [c, ...prev])
  }

  async function follow(id: string, isOfficial: boolean) {
    if (isOfficial) { await request(`/api/communities/${id}/follow`, { method: 'POST' }); return }
    const followed = communities.find(c=>c.id===id) && await request(`/api/communities/${id}/follow`, { method: 'POST' })
  }

  return (
    <div className="space-y-4">
      <div className="card p-4 space-y-2">
        <div className="font-semibold">Create Community</div>
        <div className="grid md:grid-cols-3 gap-2">
          <input className="border rounded px-3 py-2" placeholder="Community name" value={name} onChange={e=>setName(e.target.value)} />
          <select className="border rounded px-3 py-2" value={type} onChange={e=>setType(e.target.value)}>
            {['Club','Department','General'].map(t=> <option key={t}>{t}</option>)}
          </select>
          <input className="border rounded px-3 py-2" placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
        </div>
        <button className="btn-primary" onClick={createCommunity}>+ Create Community</button>
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        {communities.map(c => (
          <div key={c.id} className="card p-4 space-y-2">
            <div className="font-semibold">{c.name}</div>
            <div className="text-xs text-gray-500">{c.type}</div>
            <p className="text-sm">{c.description}</p>
            <button className="btn-primary" onClick={()=>follow(c.id, c.isOfficial)}>{c.isOfficial ? 'Following' : 'Follow'}</button>
          </div>
        ))}
      </div>
    </div>
  )
}


