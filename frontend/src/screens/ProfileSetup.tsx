import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { request, upload } from '../lib/api'

const DEPTS = ['CSE','ECE','EEE','MECH','CIVIL','IT','PROD','CHEM']

export default function ProfileSetup() {
  const [name, setName] = useState('')
  const [regNo, setRegNo] = useState('')
  const [dept, setDept] = useState(DEPTS[0])
  const [year, setYear] = useState(1)
  const [photoUrl, setPhotoUrl] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const navigate = useNavigate()

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    
    setUploading(true)
    try {
      const res = await upload(f)
      setPhotoUrl(res.url)
    } catch (error) {
      alert('Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  async function save() {
    if (!name || !regNo) {
      alert('Please fill in all required fields')
      return
    }
    
    setLoading(true)
    try {
      await request('/api/profile', { method: 'PUT', body: JSON.stringify({ name, regNo, dept, year, photoUrl }) })
      navigate('/app')
    } catch (e: any) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-cegBg py-8">
      <div className="card p-8 w-full max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="text-3xl font-bold ceg-text-gradient">Complete Your Profile</div>
          <div className="text-textSecondary">Tell us about yourself to get started</div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-textPrimary">Full Name *</label>
            <input 
              className="w-full border border-gray-300 rounded-ceg-button px-4 py-3 focus:ring-2 focus:ring-cegPrimary focus:border-transparent outline-none transition-all" 
              placeholder="Enter your full name"
              value={name} 
              onChange={e=>setName(e.target.value)} 
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-textPrimary">Register Number *</label>
            <input 
              className="w-full border border-gray-300 rounded-ceg-button px-4 py-3 focus:ring-2 focus:ring-cegPrimary focus:border-transparent outline-none transition-all" 
              placeholder="e.g., 2021CSE001"
              value={regNo} 
              onChange={e=>setRegNo(e.target.value)} 
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-textPrimary">Department</label>
            <select 
              className="w-full border border-gray-300 rounded-ceg-button px-4 py-3 focus:ring-2 focus:ring-cegPrimary focus:border-transparent outline-none transition-all" 
              value={dept} 
              onChange={e=>setDept(e.target.value)}
            >
              {DEPTS.map(d=> <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-textPrimary">Year of Study</label>
            <select 
              className="w-full border border-gray-300 rounded-ceg-button px-4 py-3 focus:ring-2 focus:ring-cegPrimary focus:border-transparent outline-none transition-all" 
              value={year} 
              onChange={e=>setYear(parseInt(e.target.value))}
            >
              {[1,2,3,4].map(y=> <option key={y} value={y}>Year {y}</option>)}
            </select>
          </div>
          
          <div className="md:col-span-2 space-y-4">
            <label className="block text-sm font-medium text-textPrimary">Profile Photo</label>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <img 
                  src={photoUrl || '/default-avatar.png'} 
                  className="h-20 w-20 rounded-full object-cover border-2 border-gray-200" 
                  alt="Profile"
                />
                {uploading && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              <div>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={onUpload}
                  className="hidden"
                  id="photo-upload"
                />
                <label 
                  htmlFor="photo-upload" 
                  className="btn-secondary cursor-pointer"
                >
                  {photoUrl ? 'Change Photo' : 'Upload Photo'}
                </label>
                <div className="text-xs text-textSecondary mt-1">
                  JPG, PNG up to 5MB
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex justify-center pt-4">
          <button 
            className="btn-primary px-8 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed" 
            onClick={save}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Complete Setup'}
          </button>
        </div>
      </div>
    </div>
  )
}


