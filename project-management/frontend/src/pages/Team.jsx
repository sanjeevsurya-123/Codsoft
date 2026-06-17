import React, { useState, useEffect } from 'react';
import { Users, Mail, Briefcase, AlertTriangle, FolderOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../utils/api';
import TaskDetailsModal from '../components/TaskDetailsModal';

export default function Team() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedUsers, setExpandedUsers] = useState({});
  const [selectedUserTasks, setSelectedUserTasks] = useState({});
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [showTaskDetailModal, setShowTaskDetailModal] = useState(false);

  useEffect(() => { loadTeamData(); }, []);

  async function loadTeamData() {
    try {
      setLoading(true);
      const data = await api.getUsers();
      setUsers(data);
      if (data.length > 0) toggleUserExpand(data[0].id);
    } catch (err) { setError(err.message || 'Failed to load team data'); } finally { setLoading(false); }
  }

  const toggleUserExpand = async (userId) => {
    const isExpanded = !!expandedUsers[userId];
    setExpandedUsers(prev => ({ ...prev, [userId]: !isExpanded }));
    if (!isExpanded && !selectedUserTasks[userId]) {
      try {
        const details = await api.getUser(userId);
        setSelectedUserTasks(prev => ({ ...prev, [userId]: details.tasks || [] }));
      } catch (err) { console.error(err); }
    }
  };

  const reloadAll = async () => {
    try {
      const data = await api.getUsers(); 
      setUsers(data);
      const expandedIds = Object.keys(expandedUsers).filter(id => expandedUsers[id]);
      for (const id of expandedIds) {
        try { 
          const details = await api.getUser(id); 
          setSelectedUserTasks(prev => ({ ...prev, [id]: details.tasks || [] })); 
        } catch (err) { console.error(err); }
      }
    } catch (err) { console.error(err); }
  };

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
      <div className="card p-6 border-red-100 text-center max-w-lg mx-auto mt-12 bg-white">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-[#0f172a] mb-2">Error</h3>
        <p className="text-[#575470] text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[rgba(22,163,74,0.08)] pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-[rgba(22,163,74,0.08)] text-[#16a34a]">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-[900] text-[1.45rem] text-[#0f172a] tracking-tight">Team Workload & Capacity</h2>
            <p className="text-[#575470] text-[0.82rem] mt-[2px]">Analyze assignments and track deliverables.</p>
          </div>
        </div>
      </div>

      {/* Team Cards */}
      <div className="space-y-4">
        {users.map((user) => {
          const isExpanded = !!expandedUsers[user.id];
          const userTasks = selectedUserTasks[user.id] || [];
          const capacityStatus =
            user.active_tasks > 3 ? { label: 'High Load', class: 'badge-danger' } :
            user.active_tasks > 1 ? { label: 'Medium Load', class: 'badge-warning' } :
            { label: 'Available', class: 'badge-success' };

          return (
            <div 
              key={user.id} 
              className={`bg-white rounded-[24px] border border-[rgba(22,163,74,0.10)] transition-all duration-300 overflow-hidden ${
                isExpanded 
                  ? 'shadow-[0_15px_40px_rgba(22,163,74,0.12)] border-[rgba(22,163,74,0.12)]' 
                  : 'shadow-sm hover:border-[rgba(22,163,74,0.16)]'
              }`}
            >
              
              {/* Profile Header */}
              <div 
                onClick={() => toggleUserExpand(user.id)} 
                className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 cursor-pointer hover:bg-[rgba(22,163,74,0.02)] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center font-[900] text-lg shadow-sm">
                    {user.avatar}
                  </div>
                  <div>
                    <h3 className="font-[900] text-base text-[#0f172a]">{user.name}</h3>
                    <p className="text-[0.78rem] text-[#575470] flex items-center gap-1.5 mt-0.5 font-[500]">
                      <Briefcase className="w-3.5 h-3.5 text-[#797693]" />
                      {user.role}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 md:gap-8">
                  <div className="hidden lg:block">
                    <p className="text-[0.68rem] text-[#797693] uppercase font-[850] tracking-wider">Email Address</p>
                    <a 
                      href={`mailto:${user.email}`} 
                      onClick={(e) => e.stopPropagation()} 
                      className="text-[0.82rem] text-[#575470] flex items-center gap-1.5 mt-1 hover:text-[#16a34a] font-[800] transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#797693]" />
                      {user.email}
                    </a>
                  </div>
                  <div>
                    <p className="text-[0.68rem] text-[#797693] uppercase font-[850] tracking-wider mb-1.5">Capacity</p>
                    <span className={`badge-pill text-[0.68rem] font-[850] ${capacityStatus.class}`}>
                      {capacityStatus.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-center md:text-left">
                    <div>
                      <p className="text-[0.68rem] text-[#797693] uppercase font-[850] tracking-wider">Active</p>
                      <p className="text-sm font-[900] text-[#16a34a] mt-0.5">{user.active_tasks}</p>
                    </div>
                    <div>
                      <p className="text-[0.68rem] text-[#797693] uppercase font-[850] tracking-wider">Completed</p>
                      <p className="text-sm font-[900] text-[#10b981] mt-0.5">{user.completed_tasks}</p>
                    </div>
                  </div>
                  <div className="p-1.5 rounded-full bg-[rgba(22,163,74,0.06)] text-[#575470] border border-[rgba(22,163,74,0.04)] hover:bg-[rgba(22,163,74,0.12)] hover:text-[#0f172a] transition-colors">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </div>

              {/* Expanded Tasks List */}
              {isExpanded && (
                <div className="border-t border-[rgba(22,163,74,0.08)] bg-[rgba(22,163,74,0.03)] px-6 py-5 rounded-b-[24px]">
                  <h4 className="text-[0.68rem] text-[#797693] font-[850] uppercase tracking-widest mb-3 flex items-center gap-2">
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Assigned Tasks</span>
                  </h4>
                  {userTasks.length === 0 ? (
                    <p className="text-[#797693] text-[0.78rem] py-4 italic">No tasks assigned to this member.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {userTasks.map((task) => (
                        <div 
                          key={task.id} 
                          onClick={(e) => { e.stopPropagation(); setActiveTaskId(task.id); setShowTaskDetailModal(true); }}
                          className="card-inner p-4 cursor-pointer space-y-3 bg-white"
                        >
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-[0.7rem] font-[850] text-[#16a34a] uppercase tracking-wide truncate max-w-[176px]">
                              {task.project_name}
                            </span>
                            <span className={`badge-pill text-[0.62rem] ${
                              task.status === 'Done' ? 'badge-success' :
                              task.status === 'In Progress' ? 'badge-warning' :
                              task.status === 'Review' ? 'badge-indigo' :
                              'bg-[rgba(22,163,74,0.08)] text-[#575470]'
                            }`}>
                              {task.status}
                            </span>
                          </div>
                          <h5 className="font-[800] text-[0.82rem] text-[#0f172a] leading-snug line-clamp-1">
                            {task.title}
                          </h5>
                          <div className="flex justify-between items-center text-[0.72rem] text-[#797693] pt-2.5 border-t border-[rgba(22,163,74,0.08)] font-[500]">
                            <span className={task.priority === 'High' ? 'text-[#dc2626] font-[800]' : ''}>
                              Priority: {task.priority}
                            </span>
                            {task.due_date && <span>Due: {task.due_date}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <TaskDetailsModal 
        taskId={activeTaskId} 
        isOpen={showTaskDetailModal}
        onClose={() => { setShowTaskDetailModal(false); setActiveTaskId(null); reloadAll(); }}
        onTaskUpdated={reloadAll} 
        currentUser={null} 
        users={users} 
      />
    </div>
  );
}

