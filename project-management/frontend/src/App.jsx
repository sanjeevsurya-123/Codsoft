import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Calendar as CalendarIcon, Users, Bell, Layers, ChevronDown } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectBoard from './pages/ProjectBoard';
import Calendar from './pages/Calendar';
import Team from './pages/Team';
import { api } from './utils/api';

function AppContent() {
  const location = useLocation();
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const u = await api.getUsers();
        setUsers(u);
        if (u.length > 0) setCurrentUser(u[0]);
      } catch (err) { console.error(err); }
    })();
  }, []);

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Projects', path: '/projects', icon: Briefcase },
    { name: 'Calendar', path: '/calendar', icon: CalendarIcon },
    { name: 'Team', path: '/team', icon: Users },
  ];

  const isActive = (path) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen text-[#0f172a] flex" style={{ fontFamily: 'Inter, sans-serif' }}>

      {/* Floating Sidebar */}
      <aside className="w-[280px] p-4 hidden md:flex flex-col shrink-0 sticky top-0 h-screen z-10">
        <div className="card h-full flex flex-col bg-white overflow-hidden">
          
          {/* Brand */}
          <div className="px-6 py-5 border-b border-[rgba(22,163,74,0.08)] flex items-center gap-3">
            <div className="w-[40px] h-[40px] rounded-xl bg-[#16a34a] flex items-center justify-center">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-[900] text-[1.1rem] tracking-tight text-[#0f172a]">Aura PM</span>
              <p className="text-[0.7rem] text-[#15803d] font-[850] uppercase tracking-wider mt-[-2px]">Workspace</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-4 space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link 
                  key={item.name} 
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-[11px] rounded-full transition-all text-[0.9rem] font-[800] ${
                    active 
                      ? 'text-white bg-[#16a34a] shadow-md shadow-[rgba(22,163,74,0.2)]' 
                      : 'text-[#575470] hover:text-[#0f172a] hover:bg-[rgba(22,163,74,0.06)]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Current User */}
          {currentUser && (
            <div className="p-4 border-t border-[rgba(22,163,74,0.08)]">
              <div className="flex items-center gap-3 p-3 bg-[rgba(22,163,74,0.06)] rounded-2xl border border-[rgba(22,163,74,0.04)]">
                <div className="w-[36px] h-[36px] rounded-xl bg-[#16a34a] text-white flex items-center justify-center font-[850] text-[0.78rem]">
                  {currentUser.avatar}
                </div>
                <div className="overflow-hidden">
                  <p className="text-[0.82rem] font-[800] text-[#0f172a] truncate">{currentUser.name}</p>
                  <p className="text-[0.72rem] text-[#797693] truncate">{currentUser.role}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">

        {/* Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-5 px-[clamp(18px,4vw,54px)] py-[14px] bg-[rgba(247,246,241,0.8)] backdrop-blur-[18px] border-b border-[rgba(22,163,74,0.08)]">
          <div className="flex items-center gap-3">
            <span className="badge-pill badge-indigo text-[0.72rem]">MetaMask Active</span>
          </div>

          <div className="flex items-center gap-3">
            {/* User switcher */}
            <div className="relative">
              <button 
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="btn-pill-secondary text-[0.82rem] min-h-[38px] cursor-pointer"
              >
                <span className="text-[#575470] font-[600]">Acting as:</span>
                {currentUser && (
                  <span className="flex items-center gap-2 font-[850] text-[#0f172a]">
                    <span className="w-[22px] h-[22px] rounded bg-[#16a34a] text-white flex items-center justify-center text-[0.6rem] font-[850]">
                      {currentUser.avatar}
                    </span>
                    {currentUser.name}
                  </span>
                )}
                <ChevronDown className="w-[14px] h-[14px] text-[#797693]" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-[240px] bg-white border border-[rgba(22,163,74,0.12)] rounded-2xl shadow-[0_20px_50px_rgba(22,163,74,0.16)] p-1.5 z-30">
                  <div className="px-3 py-2 border-b border-[rgba(22,163,74,0.08)] text-[0.7rem] text-[#797693] font-[850] uppercase tracking-wider">
                    Switch Persona
                  </div>
                  <div className="space-y-0.5 mt-1">
                    {users.map((user) => (
                      <button 
                        key={user.id} 
                        onClick={() => { setCurrentUser(user); setShowUserDropdown(false); }}
                        className={`w-full flex items-center gap-3 px-3 py-[8px] rounded-xl text-left text-[0.82rem] transition-all cursor-pointer ${
                          currentUser?.id === user.id ? 'bg-[rgba(22,163,74,0.08)] font-[800]' : 'hover:bg-[rgba(22,163,74,0.06)]'
                        }`}
                      >
                        <div className="w-[26px] h-[26px] rounded bg-[#0f172a] text-white flex items-center justify-center font-[850] text-[0.62rem]">
                          {user.avatar}
                        </div>
                        <div>
                          <div className="font-[800] text-[#0f172a]">{user.name}</div>
                          <div className="text-[0.7rem] text-[#797693]">{user.role}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            <button className="btn-pill-secondary min-h-[38px] min-w-[38px] px-0 relative cursor-pointer">
              <Bell className="w-[16px] h-[16px] text-[#0f172a]" />
              <span className="absolute top-[8px] right-[8px] w-[7px] h-[7px] rounded-full bg-[#16a34a]"></span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-[clamp(18px,5vw,72px)] py-[30px]">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:projectId" element={<ProjectBoard currentUser={currentUser} />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/team" element={<Team />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (<Router><AppContent /></Router>);
}

