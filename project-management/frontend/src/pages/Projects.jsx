import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Briefcase, Calendar, Trash2, Edit3, X, AlertCircle } from 'lucide-react';
import { api } from '../utils/api';

export default function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', status: 'Planning', priority: 'Medium', start_date: '', end_date: '' });

  useEffect(() => { load(); }, []);

  async function load() { 
    try { 
      setLoading(true); 
      setProjects(await api.getProjects()); 
    } catch (e) { 
      setError(e.message); 
    } finally { 
      setLoading(false); 
    } 
  }

  const openCreate = () => { 
    setModalMode('create'); 
    setFormData({ name: '', description: '', status: 'Planning', priority: 'Medium', start_date: '', end_date: '' }); 
    setShowModal(true); 
  };

  const openEdit = (e, p) => { 
    e.stopPropagation(); 
    setModalMode('edit'); 
    setSelectedProjectId(p.id); 
    setFormData({ name: p.name, description: p.description || '', status: p.status, priority: p.priority, start_date: p.start_date || '', end_date: p.end_date || '' }); 
    setShowModal(true); 
  };

  const handleDelete = async (e, id) => { 
    e.stopPropagation(); 
    if (window.confirm('Delete this project and all its data?')) { 
      try { 
        await api.deleteProject(id); 
        setProjects(p => p.filter(x => x.id !== id)); 
      } catch (err) { 
        alert(err.message); 
      } 
    } 
  };

  const handleSubmit = async (e) => { 
    e.preventDefault(); 
    if (!formData.name.trim()) return; 
    try { 
      if (modalMode === 'create') { 
        const n = await api.createProject(formData); 
        setProjects(p => [n, ...p]); 
      } else { 
        const u = await api.updateProject(selectedProjectId, formData); 
        setProjects(p => p.map(x => x.id === selectedProjectId ? { ...x, ...u } : x)); 
      } 
      setShowModal(false); 
    } catch (err) { 
      alert(err.message); 
    } 
  };

  const filtered = projects.filter(p => {
    const s = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return s && (statusFilter === 'All' || p.status === statusFilter);
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Active': return 'badge-indigo';
      case 'Completed': return 'badge-success';
      case 'On Hold': return 'badge-danger';
      default: return 'badge-warning';
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
        <div className="space-y-1.5">
          <span className="badge-pill badge-indigo">
            <Briefcase className="w-3.5 h-3.5" /> Workspace Portfolios
          </span>
          <h1 className="font-display font-[900] text-[2.2rem] md:text-[2.8rem] text-[#0f172a] leading-none tracking-tight">
            Project Hub
          </h1>
          <p className="text-[#575470] text-[0.92rem]">
            Browse, create, and manage your project workspaces.
          </p>
        </div>
        <button 
          onClick={openCreate} 
          className="btn-pill-primary cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-3 rounded-2xl border border-[rgba(22,163,74,0.08)] shadow-sm">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#797693]" />
          <input 
            type="text" 
            placeholder="Search projects..." 
            value={searchQuery} 
            onChange={e => setSearchQuery(e.target.value)} 
            className="field-pill pl-11 text-[0.88rem]" 
          />
        </div>
        <div className="segmented-pill w-full md:w-auto overflow-x-auto">
          {['All', 'Planning', 'Active', 'Completed', 'On Hold'].map(s => (
            <button 
              key={s} 
              onClick={() => setStatusFilter(s)} 
              className={statusFilter === s ? 'active' : ''}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-[3px] border-[rgba(22,163,74,0.16)]"></div>
            <div className="absolute inset-0 rounded-full border-[3px] border-t-[#16a34a] border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
        </div>
      ) : error ? (
        <div className="card p-8 text-center max-w-md mx-auto border-red-100">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <p className="font-[800] text-[#0f172a]">{error}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center max-w-lg mx-auto border-dashed border-[rgba(22,163,74,0.12)] bg-white/50">
          <Briefcase className="w-12 h-12 text-[#797693] mx-auto mb-4" />
          <h3 className="text-lg font-[900] text-[#0f172a] mb-1">No projects found</h3>
          <p className="text-[#575470] text-sm mb-6">Create a project to start planning tasks.</p>
          <button 
            onClick={openCreate} 
            className="btn-pill-secondary cursor-pointer"
          >
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(project => {
            const pct = project.total_tasks > 0 ? Math.round((project.completed_tasks / project.total_tasks) * 100) : 0;
            return (
              <div 
                key={project.id} 
                onClick={() => navigate(`/projects/${project.id}`)} 
                className="card p-6 cursor-pointer relative group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className={`badge-pill text-[0.68rem] ${getStatusBadgeClass(project.status)}`}>
                      {project.status}
                    </span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={e => openEdit(e, project)} 
                        className="w-[32px] h-[32px] rounded-full flex items-center justify-center hover:bg-[rgba(22,163,74,0.08)] text-[#797693] hover:text-[#0f172a] transition-all"
                      >
                        <Edit3 className="w-[14px] h-[14px]" />
                      </button>
                      <button 
                        onClick={e => handleDelete(e, project.id)} 
                        className="w-[32px] h-[32px] rounded-full flex items-center justify-center hover:bg-red-50 text-[#797693] hover:text-red-600 transition-all"
                      >
                        <Trash2 className="w-[14px] h-[14px]" />
                      </button>
                    </div>
                  </div>
                  <h3 className="font-[900] text-[1.1rem] text-[#0f172a] mb-1.5 line-clamp-1">
                    {project.name}
                  </h3>
                  <p className="text-[#575470] text-[0.85rem] line-clamp-2 leading-relaxed mb-6">
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[0.8rem] font-[800]">
                    <span className="text-[#797693]">Sprint Progress</span>
                    <span className="text-[#16a34a]">{pct}% ({project.completed_tasks}/{project.total_tasks})</span>
                  </div>
                  <div className="h-[6px] w-full bg-[rgba(22,163,74,0.12)] rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${pct}%` }} 
                      className="h-full bg-[#16a34a] rounded-full transition-all duration-500 shadow-sm"
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-[0.74rem] text-[#797693] pt-3.5 border-t border-[rgba(22,163,74,0.08)]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#797693]" />
                      {project.start_date || 'N/A'}
                    </span>
                    <span>due {project.end_date || 'N/A'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(22,163,74,0.2)] backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-[28px] overflow-hidden shadow-[0_30px_70px_rgba(22,163,74,0.18)] border border-[rgba(22,163,74,0.08)]">
            <div className="px-6 py-4 border-b border-[rgba(22,163,74,0.08)] flex items-center justify-between">
              <h2 className="font-[900] text-[1.1rem] text-[#0f172a]">
                {modalMode === 'create' ? 'Create New Project' : 'Edit Project Details'}
              </h2>
              <button 
                onClick={() => setShowModal(false)} 
                className="w-[32px] h-[32px] rounded-full flex items-center justify-center hover:bg-[rgba(22,163,74,0.08)] text-[#797693] cursor-pointer transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                  Project Name *
                </label>
                <input 
                  type="text" 
                  required 
                  value={formData.name} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                  placeholder="e.g. Apollo Dashboard" 
                  className="field-pill" 
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                  Description
                </label>
                <textarea 
                  value={formData.description} 
                  onChange={e => setFormData({ ...formData, description: e.target.value })} 
                  placeholder="Summarize key objectives and deliverables..." 
                  className="field-pill" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                    Status
                  </label>
                  <select 
                    value={formData.status} 
                    onChange={e => setFormData({ ...formData, status: e.target.value })} 
                    className="field-pill"
                  >
                    <option>Planning</option>
                    <option>Active</option>
                    <option>Completed</option>
                    <option>On Hold</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                    Priority
                  </label>
                  <select 
                    value={formData.priority} 
                    onChange={e => setFormData({ ...formData, priority: e.target.value })} 
                    className="field-pill"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                    Start Date
                  </label>
                  <input 
                    type="date" 
                    value={formData.start_date} 
                    onChange={e => setFormData({ ...formData, start_date: e.target.value })} 
                    className="field-pill" 
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[0.74rem] text-[#575470] font-[800] uppercase tracking-wider">
                    End Date
                  </label>
                  <input 
                    type="date" 
                    value={formData.end_date} 
                    onChange={e => setFormData({ ...formData, end_date: e.target.value })} 
                    className="field-pill" 
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(22,163,74,0.08)]">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  className="btn-pill-secondary cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-pill-primary cursor-pointer"
                >
                  {modalMode === 'create' ? 'Create Project' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

