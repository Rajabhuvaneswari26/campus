import { useEffect, useState } from 'react'
import { request } from '../../lib/api'

type Post = { id: string; content: string; mediaUrl?: string; createdAt: string }

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([])
  useEffect(() => {
    request('/api/feed').then(setPosts).catch(()=>{})
  }, [])
  return (
    <div className="space-y-4">
      {posts.map(p => (
        <div key={p.id} className="card p-4">
          <div className="text-sm text-gray-500">{new Date(p.createdAt).toLocaleString()}</div>
          <div className="mt-2">{p.content}</div>
          {p.mediaUrl && <img src={p.mediaUrl} className="mt-2 rounded" />}
          <div className="mt-2 flex gap-4">
            <button className="text-primary">❤️ Like</button>
            <button className="text-primary">🔗 Share</button>
          </div>
        </div>
      ))}
      {posts.length === 0 && <div className="text-center text-gray-500">No posts yet. Follow communities to see updates.</div>}
    </div>
  )
}


