import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { request } from '../../lib/api'
import { socket } from '../../lib/socket'

type Group = { id: string; name: string; code: string }
type Message = { id: string; content: string; senderId: string; createdAt: string }

function GroupList({ onOpen }: { onOpen: (g: Group) => void }) {
  const [groups, setGroups] = useState<Group[]>([])
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  useEffect(() => { request('/api/groups').then(setGroups) }, [])
  async function createGroup() {
    const g = await request('/api/groups', { method: 'POST', body: JSON.stringify({ name }) })
    setGroups(prev => [g, ...prev])
  }
  async function joinGroup() {
    const g = await request('/api/groups/join', { method: 'POST', body: JSON.stringify({ code }) })
    setGroups(prev => [g, ...prev.filter(x=>x.id!==g.id)])
  }
  return (
    <div className="space-y-4">
      <div className="card p-4 space-y-2">
        <div className="font-semibold">Create Group</div>
        <div className="flex gap-2">
          <input className="border rounded px-3 py-2 flex-1" placeholder="Group name" value={name} onChange={e=>setName(e.target.value)} />
          <button className="btn-primary" onClick={createGroup}>Create</button>
        </div>
      </div>
      <div className="card p-4 space-y-2">
        <div className="font-semibold">Join Group</div>
        <div className="flex gap-2">
          <input className="border rounded px-3 py-2 flex-1" placeholder="Enter code" value={code} onChange={e=>setCode(e.target.value)} />
          <button className="btn-primary" onClick={joinGroup}>Join</button>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {groups.map(g => (
          <div key={g.id} className="card p-4 cursor-pointer" onClick={()=>onOpen(g)}>
            <div className="font-semibold">{g.name}</div>
            <div className="text-xs text-gray-500">Code: {g.code}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Chat({ group }: { group: Group }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  useEffect(() => {
    socket.connect()
    socket.emit('join', group.id)
    request(`/api/groups/${group.id}/messages`).then(setMessages)
    const handler = (msg: Message) => {
      if (msg && (msg as any).groupId === group.id) setMessages(prev => [...prev, msg])
    }
    socket.on('message:new', handler)
    return () => { socket.off('message:new', handler); socket.disconnect() }
  }, [group.id])
  async function send() {
    if (!text.trim()) return
    const msg = await request(`/api/groups/${group.id}/messages`, { method: 'POST', body: JSON.stringify({ content: text }) })
    setText('')
    setMessages(prev => [...prev, msg])
  }
  return (
    <div className="flex flex-col h-[70vh]">
      <div className="flex-1 overflow-y-auto space-y-2 p-2">
        {messages.map(m => (
          <div key={m.id} className="card p-2">
            <div className="text-xs text-gray-500">{new Date(m.createdAt).toLocaleTimeString()}</div>
            <div>{m.content}</div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input className="border rounded px-3 py-2 flex-1" value={text} onChange={e=>setText(e.target.value)} placeholder="Type a message" />
        <button className="btn-primary" onClick={send}>Send</button>
      </div>
    </div>
  )
}

export default function Groups() {
  const [active, setActive] = useState<Group | null>(null)
  return (
    <div>
      {!active && <GroupList onOpen={setActive} />}
      {active && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="font-semibold">{active.name}</div>
            <button className="text-primary" onClick={()=>setActive(null)}>Back</button>
          </div>
          <Chat group={active} />
        </div>
      )}
    </div>
  )
}


