import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Search, Filter, Calendar, CheckSquare, User, AlertCircle } from 'lucide-react';
import { api } from '../utils/api';
import TaskDetailsModal from '../components/TaskDetailsModal';

const COLUMNS = [
  { id: 'To Do', label: 'To Do', dot: '#797693' },
  { id: 'In Progress', label: 'In Progress', dot: '#16a34a' },
  { id: 'Review', label: 'Review', dot: '#d97706' },
  { id: 'Done', label: 'Completed', dot: '#10b981' }
];

export default function ProjectBoard({ currentUser }) {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [createStatus, setCreateStatus] = useState('To Do');
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium', due_date: '', assignee_id: '' });

  useEffect(() => { loadAll(); }, [projectId]);
  
  async function loadAll() { 
    try { 
      setLoading(true); 
      const [p, t, u] = await Promise.all([api.getProject(projectId), api.getTasks(projectId), api.getUsers()]); 
      setProject(p); 
      setTasks(t); 
      setUsers(u); 
    } catch (e) { 
      setError(e.message); 
    } finally { 
      setLoading(false); 
    } 
  }
  
  async function reload() { 
    try { 
      const [t, p] = await Promise.all([api.getTasks(projectId), api.getProject(projectId)]); 
      setTasks(t); 
      setProject(p); 
    } catch (e) { 
      console.error(e); 
    } 
  }

  const onDragStart = (e, id) => { 
    setDraggedTaskId(id); 
    e.dataTransfer.setData('text/plain', id); 
    e.dataTransfer.effectAllowed = 'move'; 
  };
  
  const onDragOver = (e, col) => { 
    e.preventDefault(); 
    setDragOverColumn(col); 
  };
  
  const onDrop = async (e, status) => {
    e.preventDefault(); 
    setDragOverColumn(null);
    const id = e.dataTransfer.getData('text/plain') || draggedTaskId;
    const t = tasks.find(x => x.id === Number(id));
    if (t && t.status !== status) { 
      setTasks(prev => prev.map(x => x.id === Number(id) ? { ...x, status } : x)); 
      try { 
        await api.updateTask(id, { status }); 
        reload(); 
      } catch { 
        loadAll(); 
      } 
    }
    setDraggedTaskId(null);
  };

  const openCreate = (s) => { 
    setCreateStatus(s); 
    setForm({ title: '', description: '', priority: 'Medium', due_date: '', assignee_id: '' }); 
    setShowCreate(true); 
  };
  
  const submitCreate = async (e) => { 
    e.preventDefault(); 
    if (!form.title.trim()) return; 
    try { 
      await api.createTask({ 
        ...form, 
        project_id: Number(projectId), 
        status: createStatus, 
        assignee_id: form.assignee_id ? Number(form.assignee_id) : null 
      }); 
      setShowCreate(false); 
      reload(); 
    } catch (err) { 
      alert(err.message); 
    } 
  };

  const filtered = tasks.filter(t => {
    const s = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || (t.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const a = assigneeFilter === 'All' || (assigneeFilter === 'Unassigned' && !t.assignee_id) || t.assignee_id === Number(assigneeFilter);
    const p = priorityFilter === 'All' || t.priority === priorityFilter;
    return s && a && p;
  });

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-[3px] border-[rgba(22,163,74,0.16)]"></div>
          <div className="absolute inset-0 rounded-full border-[3px] border-t-[#16a34a] border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
        </div>
      </div>
    );
  }
  
  if (error || !project) {
    return (
      <div className="card p-8 text-center max-w-lg mx-auto mt-12 border-red-100">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
        <h3 className="font-[900] text-[#0f172a]">{error || 'Project not found'}</h3>
        <Link to="/projects" className="btn-pill-primary mt-4 inline-flex">Back to Projects</Link>
      </div>
    );
  }

  const pct = project.total_tasks > 0 ? Math.round((project.completed_tasks / project.total_tasks) * 100) : 0;

  return (
    <div className="space-y-6 flex flex-col">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-5 border-b border-[rgba(22,163,74,0.08)]">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Link 
              to="/projects" 
              className="w-[32px] h-[32px] rounded-full flex items-center justify-center hover:bg-white border border-transparent hover:border-[rgba(22,163,74,0.12)] text-[#797693] hover:text-[#0f172a] transition-all"
            >
              <ArrowLeft className="w-[16px] h-[16px]" />
            </Link>
            <h1 className="font-display font-[900] text-[clamp(1.5rem,3vw,2.2rem)] text-[#0f172a] leading-none m-0">
              {project.name}
            </h1>
            <span className={`badge-pill text-[0.68rem] ${project.status === 'Active' ? 'badge-indigo' : 'badge-success'}`}>
              {project.status}
            </span>
          </div>
          <p className="text-[0.88rem] text-[#575470] pl-11 max-w-2xl leading-relaxed m-0">
            {project.description || 'No description provided.'}
          </p>
        </div>
        <div className="w-full lg:w-64 space-y-2 shrink-0">
          <div className="flex justify-between text-[0.8rem] font-[800]">
            <span className="text-[#797693]">Sprint Progress</span>
            <span className="text-[#16a34a]">{pct}%</span>
          </div>
          <div className="h-[6px] bg-[rgba(22,163,74,0.12)] rounded-full overflow-hidden">
            <div 
              style={{ width: `${pct}%` }} 
              className="h-full bg-[#16a34a] rounded-full transition-all duration-500 shadow-sm"
            ></div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-3 flex flex-col md:flex-row gap-4 justify-between items-center bg-white">
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#797693]" />
          <input 
            type="text" 
            placeholder="Search tasks..." 
            value={searchQuery} 
            onChange={e => setSearchQuery(e.target.value)} 
            className="field-pill pl-11 text-[0.86rem] min-h-[38px]" 
          />
        </div>
        <div className="flex items-center gap-3 flex-wrap md:flex-nowrap">
          <div className="flex items-center gap-2 bg-[rgba(22,163,74,0.06)] px-3 py-1.5 rounded-full border border-[rgba(22,163,74,0.04)]">
            <User className="w-[14px] h-[14px] text-[#797693]" />
            <select 
              value={assigneeFilter} 
              onChange={e => setAssigneeFilter(e.target.value)} 
              className="bg-transparent border-0 outline-none text-[0.82rem] font-[800] text-[#0f172a] cursor-pointer"
            >
              <option value="All">All Assignees</option>
              <option value="Unassigned">Unassigned</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 bg-[rgba(22,163,74,0.06)] px-3 py-1.5 rounded-full border border-[rgba(22,163,74,0.04)]">
            <Filter className="w-[14px] h-[14px] text-[#797693]" />
            <select 
              value={priorityFilter} 
              onChange={e => setPriorityFilter(e.target.value)} 
              className="bg-transparent border-0 outline-none text-[0.82rem] font-[800] text-[#0f172a] cursor-pointer"
            >
              <option value="All">All Priorities</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 flex-1 items-start min-h-[50vh] pb-8">
        {COLUMNS.map(col => {
          const colTasks = filtered.filter(t => t.status === col.id);
          const over = dragOverColumn === col.id;
          return (
            <div 
              key={col.id} 
              onDragOver={e => onDragOver(e, col.id)} 
              onDrop={e => onDrop(e, col.id)}
              className={`flex flex-col rounded-[24px] p-4 transition-all duration-300 ${
                over 
                  ? 'bg-[rgba(99,102,241,0.08)] border border-[#16a34a]/30 shadow-md shadow-[#16a34a]/5' 
                  : 'bg-[rgba(22,163,74,0.06)] border border-transparent'
              }`}
            >
              {/* Column Header */}
              <div className="flex justify-between items-center pb-3 mb-3 border-b border-[rgba(22,163,74,0.08)]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: col.dot }}></span>
                  <h3 className="font-[900] text-[0.85rem] text-[#0f172a] tracking-tight">{col.label}</h3>
                  <span className="badge-pill badge-indigo text-[0.68rem] py-0.5 px-2">{colTasks.length}</span>
                </div>
                <button 
                  onClick={() => openCreate(col.id)} 
                  className="w-[28px] h-[28px] rounded-full flex items-center justify-center text-[#797693] hover:text-[#0f172a] hover:bg-white transition-all cursor-pointer shadow-sm border border-transparent hover:border-[rgba(22,163,74,0.12)]"
                >
                  <Plus className="w-[14px] h-[14px]" />
                </button>
              </div>

              {/* Tasks List */}
              <div className="space-y-3 min-h-[350px] overflow-y-auto kanban-column-scroll max-h-[70vh] pr-1">
                {colTasks.length === 0 ? (
                  <div className="border border-dashed border-[rgba(22,163,74,0.16)] rounded-[16px] py-16 text-center text-[#797693] text-[0.8rem] bg-white/30">
                    No tasks yet
                  </div>
                ) : (
                  colTasks.map(task => (
                    <div 
                      key={task.id} 
                      draggable 
                      onDragStart={e => onDragStart(e, task.id)} 
                      onClick={() => { setActiveTaskId(task.id); setShowDetail(true); }}
                      className="card-inner p-4 cursor-grab active:cursor-grabbing space-y-3 group select-none bg-white"
                    >
                      <div className="flex justify-between items-center">
                        <span className={`badge-pill text-[0.62rem] ${
                          task.priority === 'High' ? 'badge-danger' : 'badge-indigo'
                        }`}>
                          {task.priority}
                        </span>
                        <div className="w-[26px] h-[26px] rounded-full bg-[#0f172a] text-white flex items-center justify-center font-[850] text-[0.62rem] border border-[rgba(22,163,74,0.10)]">
                          {task.assignee_avatar || '?'}
                        </div>
                      </div>
                      <h4 className="font-[800] text-[0.88rem] leading-snug text-[#0f172a] line-clamp-2">
                        {task.title}
                      </h4>
                      {task.description && (
                        <p className="text-[0.78rem] text-[#575470] line-clamp-2 leading-relaxed">
                          {task.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-3 border-t border-[rgba(22,163,74,0.08)] text-[0.74rem] text-[#797693]">
                        {task.subtask_total > 0 ? (
                          <span className="flex items-center gap-1 font-[800] text-[#16a34a]">
                            <CheckSquare className="w-3.5 h-3.5" />
                            {task.subtask_completed}/{task.subtask_total}
                          </span>
                        ) : <span></span>}
                        {task.due_date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#797693]" />
                            {task.due_date}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Task Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(22,163,74,0.2)] backdrop-blur-md">
          <div className="bg-white w-full max-w-md rounded-[28px] overflow-hidden shadow-[0_30px_70px_rgba(22,163,74,0.18)] border border-[rgba(22,163,74,0.08)]">
            <div className="px-6 py-4 border-b border-[rgba(22,163,74,0.08)] flex items-center justify-between">
              <h2 className="font-[900] text-[1.1rem] text-[#0f172a]">
                Create Task — {createStatus}
              </h2>
              <button 
                onClick={() => setShowCreate(false)} 
                className="w-[32px] h-[32px] rounded-full flex items-center justify-center hover:bg-[rgba(22,163,74,0.08)] text-[#797693] cursor-pointer transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={submitCreate} className="p-6 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                  Task Title *
                </label>
                <input 
                  type="text" 
                  required 
                  value={form.title} 
                  onChange={e => setForm({ ...form, title: e.target.value })} 
                  className="field-pill" 
                  placeholder="Summarize the action item..."
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                  Description
                </label>
                <textarea 
                  value={form.description} 
                  onChange={e => setForm({ ...form, description: e.target.value })} 
                  className="field-pill" 
                  placeholder="Provide context and notes..." 
                  rows="2" 
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                  Assignee
                </label>
                <select 
                  value={form.assignee_id} 
                  onChange={e => setForm({ ...form, assignee_id: e.target.value })} 
                  className="field-pill"
                >
                  <option value="">Unassigned</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                    Priority
                  </label>
                  <select 
                    value={form.priority} 
                    onChange={e => setForm({ ...form, priority: e.target.value })} 
                    className="field-pill"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                    Due Date
                  </label>
                  <input 
                    type="date" 
                    value={form.due_date} 
                    onChange={e => setForm({ ...form, due_date: e.target.value })} 
                    className="field-pill" 
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(22,163,74,0.08)]">
                <button 
                  type="button" 
                  onClick={() => setShowCreate(false)} 
                  className="btn-pill-secondary cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-pill-primary cursor-pointer"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <TaskDetailsModal 
        taskId={activeTaskId} 
        isOpen={showDetail} 
        onClose={() => { setShowDetail(false); setActiveTaskId(null); }} 
        onTaskUpdated={reload} 
        currentUser={currentUser} 
        users={users} 
      />
    </div>
  );
}

