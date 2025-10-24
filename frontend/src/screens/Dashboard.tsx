import { NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import Feed from './tabs/Feed'
import Groups from './tabs/Groups'
import Communities from './tabs/Communities'
import NotificationsTab from './tabs/NotificationsTab'
import Profile from './tabs/Profile'

function TabLink({ to, label, icon }: { to: string; label: string; icon: string }) {
  return (
    <NavLink to={to} className={({ isActive }) => `flex-1 text-center py-3 ${isActive ? 'text-primary' : 'text-gray-500'}`}>
      <div className="text-xl">{icon}</div>
      <div className="text-xs">{label}</div>
    </NavLink>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 p-4">
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/groups/*" element={<Groups />} />
          <Route path="/communities/*" element={<Communities />} />
          <Route path="/notifications" element={<NotificationsTab />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </div>
      <div className="border-t bg-white flex text-sm">
        <TabLink to="/app" label="Feed" icon="🏠" />
        <TabLink to="/app/groups" label="Groups" icon="💬" />
        <TabLink to="/app/communities" label="Communities" icon="🏛" />
        <TabLink to="/app/notifications" label="Alerts" icon="🔔" />
        <TabLink to="/app/profile" label="Profile" icon="👤" />
      </div>
    </div>
  )
}


