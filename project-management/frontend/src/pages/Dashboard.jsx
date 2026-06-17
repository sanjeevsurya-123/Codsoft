import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, Clock, AlertTriangle, TrendingUp, ArrowRight, ListTodo, Calendar as CalIcon, Activity } from 'lucide-react';
import { api } from '../utils/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setStats(await api.getDashboardStats());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-[3px] border-[rgba(22,163,74,0.16)]"></div>
          <div className="absolute inset-0 rounded-full border-[3px] border-t-[#16a34a] border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-8 text-center max-w-md mx-auto mt-12 border-red-100">
        <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
        <h3 className="text-lg font-[900] text-[#0f172a]">Error</h3>
        <p className="text-[#575470] text-sm mt-1">{error}</p>
      </div>
    );
  }

  const { projects, tasks, priorities, upcomingDeadlines, recentActivities, memberWorkloads } = stats;
  const rate = tasks.total > 0 ? Math.round((tasks.done / tasks.total) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
        <div className="space-y-1.5">
          <span className="badge-pill badge-indigo">
            <TrendingUp className="w-3.5 h-3.5" /> Workspace Overview
          </span>
          <h1 className="font-display font-[900] text-[2.2rem] md:text-[2.8rem] text-[#0f172a] leading-none tracking-tight">
            Dashboard
          </h1>
          <p className="text-[#575470] text-[0.92rem] max-w-md">
            Real-time analytics and activity logs across all your projects.
          </p>
        </div>
      </div>

      {/* MetaMask-Style Highly Rounded & Colorful Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Deep Indigo */}
        <div className="card-indigo p-6 flex flex-col justify-between min-h-[140px] relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[0.72rem] font-[850] uppercase tracking-wider opacity-80">Total Projects</span>
            <div className="p-1.5 rounded-lg bg-white/10 text-white">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-[900] tracking-tight">{projects.total}</h3>
            <p className="text-[0.7rem] text-white/60 mt-1 font-[600]">Active workspaces</p>
          </div>
        </div>

        {/* Card 2: Light Lilac */}
        <div className="card-lilac p-6 flex flex-col justify-between min-h-[140px] relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[0.72rem] font-[850] uppercase tracking-wider opacity-85">Pending Tasks</span>
            <div className="p-1.5 rounded-lg bg-[#e2d2fd] text-[#4c1d95]">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-[900] tracking-tight">
              {tasks.todo + tasks.in_progress + tasks.review}
            </h3>
            <p className="text-[0.7rem] text-[#4c1d95]/70 mt-1 font-[600]">Needs attention</p>
          </div>
        </div>

        {/* Card 3: Light Peach */}
        <div className="card-peach p-6 flex flex-col justify-between min-h-[140px] relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[0.72rem] font-[850] uppercase tracking-wider opacity-85">Completed Tasks</span>
            <div className="p-1.5 rounded-lg bg-[#ffd8b3] text-[#854d0e]">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-[900] tracking-tight">{tasks.done}</h3>
            <p className="text-[0.7rem] text-[#854d0e]/70 mt-1 font-[600]">Sprint deliverables</p>
          </div>
        </div>

        {/* Card 4: Light Sage */}
        <div className="card-sage p-6 flex flex-col justify-between min-h-[140px] relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[0.72rem] font-[850] uppercase tracking-wider opacity-85">Completion Rate</span>
            <div className="p-1.5 rounded-lg bg-[#cbf2d8] text-[#065f46]">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-[900] tracking-tight">{rate}%</h3>
            <p className="text-[0.7rem] text-[#065f46]/70 mt-1 font-[600]">Workspace efficiency</p>
          </div>
        </div>

      </div>

      {/* Charts & Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Status Chart */}
        <div className="card p-6 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-[rgba(22,163,74,0.08)] pb-4">
            <div className="flex items-center gap-2">
              <ListTodo className="w-4.5 h-4.5 text-[#16a34a]" />
              <h2 className="font-[900] text-[1.1rem] text-[#0f172a]">Tasks by Status</h2>
            </div>
            <span className="badge-pill badge-indigo text-[0.72rem]">Breakdown</span>
          </div>

          <div className="h-56 flex items-end justify-around gap-6 pt-6 relative">
            {[0.25, 0.5, 0.75].map((f, i) => (
              <div 
                key={i} 
                className="absolute border-b border-[rgba(22,163,74,0.08)] inset-x-0 pointer-events-none" 
                style={{ top: `${f * 100}%` }}
              ></div>
            ))}

            {[
              { label: 'To Do', count: tasks.todo, color: '#797693' },
              { label: 'In Progress', count: tasks.in_progress, color: '#16a34a' },
              { label: 'Review', count: tasks.review, color: '#d97706' },
              { label: 'Completed', count: '#10b981' }
            ].map((col) => {
              const barColor = col.label === 'Completed' ? col.color : col.color;
              return (
                <div key={col.label} className="flex flex-col items-center gap-2 w-full z-10">
                  <span className="text-[0.82rem] font-[850] text-[#0f172a]">{col.count}</span>
                  <div 
                    style={{ 
                      height: `${tasks.total > 0 ? (col.count / tasks.total) * 140 : 0}px`, 
                      background: barColor 
                    }} 
                    className="w-12 md:w-16 rounded-t-lg min-h-[6px] transition-all duration-500 shadow-sm"
                  ></div>
                  <span className="text-[0.75rem] font-[750] text-[#575470]">{col.label}</span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-[rgba(22,163,74,0.08)] pt-4">
            {[
              { label: 'High Priority', count: priorities.High || 0, color: '#dc2626' },
              { label: 'Medium', count: priorities.Medium || 0, color: '#16a34a' },
              { label: 'Low', count: priorities.Low || 0, color: '#575470' }
            ].map(p => (
              <div key={p.label} className="text-center">
                <p className="text-[0.68rem] font-[800] text-[#797693] uppercase tracking-wider">{p.label}</p>
                <p className="text-[0.92rem] font-[850] mt-0.5" style={{ color: p.color }}>{p.count} tasks</p>
              </div>
            ))}
          </div>
        </div>

        {/* Team Workload */}
        <div className="card p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[rgba(22,163,74,0.08)] pb-4">
            <h2 className="font-[900] text-[1.1rem] text-[#0f172a]">Team Workload</h2>
            <Link 
              to="/team" 
              className="text-[0.82rem] text-[#16a34a] font-[850] hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-4">
            {memberWorkloads.map(m => {
              const pct = Math.min(100, Math.round((m.active_tasks / 5) * 100));
              return (
                <div key={m.id} className="p-3 bg-[rgba(22,163,74,0.04)] rounded-xl border border-[rgba(22,163,74,0.02)] hover:border-[rgba(22,163,74,0.08)] transition-all">
                  <div className="flex items-center justify-between text-[0.82rem] mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-[26px] h-[26px] rounded bg-[#0f172a] text-white flex items-center justify-center font-[850] text-[0.62rem]">
                        {m.avatar}
                      </div>
                      <span className="font-[800] text-[#0f172a]">{m.name}</span>
                    </div>
                    <span className="text-[#575470] font-[800]">{m.active_tasks} active</span>
                  </div>
                  <div className="h-[6px] w-full bg-[rgba(22,163,74,0.12)] rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${pct}%` }} 
                      className={`h-full rounded-full transition-all duration-500 ${
                        m.active_tasks > 3 ? 'bg-[#dc2626]' : m.active_tasks > 1 ? 'bg-[#16a34a]' : 'bg-[#797693]'
                      }`}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Deadlines & Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Deadlines Card */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[rgba(22,163,74,0.08)] pb-4">
            <CalIcon className="w-4.5 h-4.5 text-[#16a34a]" />
            <h2 className="font-[900] text-[1.1rem] text-[#0f172a]">Upcoming Deadlines</h2>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {upcomingDeadlines.length === 0 ? (
              <p className="text-[#575470] text-center text-sm py-8 italic">No upcoming deadlines.</p>
            ) : (
              upcomingDeadlines.map(dl => (
                <div key={dl.id} className="card-inner p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[0.88rem] font-[800] text-[#0f172a] truncate m-0">
                      {dl.title}
                    </h3>
                    <p className="text-[0.76rem] text-[#575470] m-0 mt-1">
                      Project: <span className="text-[#16a34a] font-[800]">{dl.project_name}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-[0.82rem] font-[800] text-[#0f172a] m-0">{dl.due_date}</p>
                      <span className={`badge-pill text-[0.62rem] mt-1.5 ${
                        dl.priority === 'High' ? 'badge-danger' : 'badge-indigo'
                      }`}>
                        {dl.priority}
                      </span>
                    </div>
                    <div className="w-[30px] h-[30px] rounded-lg bg-[rgba(22,163,74,0.08)] border border-[rgba(22,163,74,0.04)] flex items-center justify-center font-[850] text-[0.68rem] text-[#0f172a]">
                      {dl.assignee_avatar || '?'}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Activity Card */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[rgba(22,163,74,0.08)] pb-4">
            <Activity className="w-4.5 h-4.5 text-[#16a34a]" />
            <h2 className="font-[900] text-[1.1rem] text-[#0f172a]">Recent Activity</h2>
          </div>
          <div className="overflow-y-auto max-h-80 space-y-3 pr-1">
            {recentActivities.length === 0 ? (
              <p className="text-[#575470] text-center text-sm py-8 italic">No activity yet.</p>
            ) : (
              recentActivities.map(act => (
                <div key={act.id} className="p-3 bg-[rgba(22,163,74,0.04)] rounded-2xl border border-[rgba(22,163,74,0.02)] hover:border-[rgba(22,163,74,0.06)] transition-all flex gap-3 text-[0.82rem] leading-relaxed">
                  <div className="w-[28px] h-[28px] rounded bg-[#0f172a] text-white flex items-center justify-center font-[850] text-[0.62rem] shrink-0">
                    {act.user_avatar || 'S'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[#575470] m-0">
                      <span className="font-[850] text-[#0f172a]">{act.user_name || 'System'}</span> {act.details}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[0.72rem] text-[#16a34a] font-[850] uppercase tracking-wide">
                        {act.project_name}
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[rgba(22,163,74,0.15)]"></span>
                      <span className="text-[0.72rem] text-[#797693]">
                        {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

