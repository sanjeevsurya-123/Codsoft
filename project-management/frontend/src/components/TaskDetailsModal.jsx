import React, { useState, useEffect } from 'react';
import { X, User, Calendar, Flag, CheckSquare, MessageSquare, Plus, Trash2, AlertCircle } from 'lucide-react';
import { api } from '../utils/api';

export default function TaskDetailsModal({ taskId, isOpen, onClose, onTaskUpdated, currentUser, users }) {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newSub, setNewSub] = useState('');
  const [newComment, setNewComment] = useState('');

  useEffect(() => { 
    if (isOpen && taskId) load(); 
  }, [isOpen, taskId]);

  async function load() { 
    try { 
      setLoading(true); 
      setTask(await api.getTask(taskId)); 
    } catch (e) { 
      setError(e.message); 
    } finally { 
      setLoading(false); 
    } 
  }

  const update = async (f, v) => { 
    try { 
      const u = await api.updateTask(taskId, { [f]: v }); 
      setTask(p => ({ ...p, ...u })); 
      onTaskUpdated(); 
    } catch (e) { 
      alert(e.message); 
    } 
  };

  const addSub = async e => { 
    e.preventDefault(); 
    if (!newSub.trim()) return; 
    try { 
      const a = await api.addSubtask(taskId, newSub.trim()); 
      setTask(p => ({ ...p, subtasks: [...(p.subtasks || []), a] })); 
      setNewSub(''); 
      onTaskUpdated(); 
    } catch (e) { 
      alert(e.message); 
    } 
  };

  const toggleSub = async (id, v) => { 
    try { 
      const u = await api.toggleSubtask(id, v); 
      setTask(p => ({ ...p, subtasks: p.subtasks.map(s => s.id === id ? u : s) })); 
      onTaskUpdated(); 
    } catch (e) { 
      alert(e.message); 
    } 
  };

  const delSub = async id => { 
    try { 
      await api.deleteSubtask(id); 
      setTask(p => ({ ...p, subtasks: p.subtasks.filter(s => s.id !== id) })); 
      onTaskUpdated(); 
    } catch (e) { 
      alert(e.message); 
    } 
  };

  const addComment = async e => { 
    e.preventDefault(); 
    if (!newComment.trim() || !currentUser) return; 
    try { 
      const a = await api.addComment(taskId, currentUser.id, newComment.trim()); 
      setTask(p => ({ ...p, comments: [...(p.comments || []), a] })); 
      setNewComment(''); 
      onTaskUpdated(); 
    } catch (e) { 
      alert(e.message); 
    } 
  };

  const delComment = async id => { 
    try { 
      await api.deleteComment(id); 
      setTask(p => ({ ...p, comments: p.comments.filter(c => c.id !== id) })); 
      onTaskUpdated(); 
    } catch (e) { 
      alert(e.message); 
    } 
  };

  const delTask = async () => { 
    if (window.confirm('Delete this task?')) { 
      try { 
        await api.deleteTask(taskId); 
        onTaskUpdated(); 
        onClose(); 
      } catch (e) { 
        alert(e.message); 
      } 
    } 
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(22,163,74,0.18)] backdrop-blur-md">
      <div className="bg-white w-full max-w-2xl flex flex-col max-h-[90vh] rounded-[28px] overflow-hidden shadow-[0_30px_70px_rgba(22,163,74,0.15)] border border-[rgba(22,163,74,0.08)]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[rgba(22,163,74,0.08)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="badge-pill badge-indigo text-[0.72rem]">Task Scope</span>
            {task && (
              <span className="text-[0.82rem] font-[800] text-[#797693] truncate max-w-xs">
                {task.project_name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {task && (
              <button 
                onClick={delTask} 
                className="w-[32px] h-[32px] rounded-full flex items-center justify-center hover:bg-red-50 text-[#797693] hover:text-red-600 transition-all cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button 
              onClick={onClose} 
              className="w-[32px] h-[32px] rounded-full flex items-center justify-center hover:bg-[rgba(22,163,74,0.08)] text-[#797693] cursor-pointer transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Loading / Error States */}
        {loading ? (
          <div className="p-16 flex justify-center">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 rounded-full border-[3px] border-[rgba(22,163,74,0.08)]"></div>
              <div className="absolute inset-0 rounded-full border-[3px] border-t-[#16a34a] border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
            </div>
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="font-[800] text-[#0f172a]">{error}</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">

            {/* Editable Title */}
            <input 
              type="text" 
              value={task.title} 
              onChange={e => setTask({ ...task, title: e.target.value })} 
              onBlur={e => update('title', e.target.value)}
              className="w-full text-[1.4rem] font-[900] bg-transparent border-b-2 border-transparent hover:border-[rgba(22,163,74,0.08)] focus:border-[#16a34a] focus:outline-none py-1 text-[#0f172a] transition-all" 
            />

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.74rem] text-[#797693] font-[850] uppercase tracking-wider">
                Description
              </label>
              <textarea 
                value={task.description || ''} 
                onChange={e => setTask({ ...task, description: e.target.value })} 
                onBlur={e => update('description', e.target.value)}
                placeholder="Add task details and notes..." 
                className="field-pill text-[0.88rem]" 
                rows="2" 
              />
            </div>

            {/* Properties Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-[rgba(22,163,74,0.06)] border border-[rgba(22,163,74,0.02)] rounded-2xl">
              <div className="flex flex-col gap-1.5">
                <label className="text-[0.7rem] text-[#797693] font-[850] uppercase tracking-wider flex items-center gap-1">
                  <User className="w-[13px] h-[13px]" /> Assignee
                </label>
                <select 
                  value={task.assignee_id || ''} 
                  onChange={e => update('assignee_id', e.target.value ? Number(e.target.value) : null)} 
                  className="field-pill min-h-[38px] text-[0.86rem] bg-white"
                >
                  <option value="">Unassigned</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[0.7rem] text-[#797693] font-[850] uppercase tracking-wider flex items-center gap-1">
                  <Flag className="w-[13px] h-[13px]" /> Priority
                </label>
                <select 
                  value={task.priority} 
                  onChange={e => update('priority', e.target.value)} 
                  className="field-pill min-h-[38px] text-[0.86rem] bg-white"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[0.7rem] text-[#797693] font-[850] uppercase tracking-wider flex items-center gap-1">
                  <Calendar className="w-[13px] h-[13px]" /> Due Date
                </label>
                <input 
                  type="date" 
                  value={task.due_date || ''} 
                  onChange={e => update('due_date', e.target.value || null)} 
                  className="field-pill min-h-[38px] text-[0.86rem] bg-white" 
                />
              </div>
            </div>

            {/* Checklist */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-[rgba(22,163,74,0.08)] pb-2">
                <CheckSquare className="w-4 h-4 text-[#16a34a]" />
                <h3 className="font-[900] text-[0.88rem] text-[#0f172a] m-0">Checklist</h3>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {(task.subtasks || []).length === 0 ? (
                  <p className="text-[0.82rem] text-[#797693] italic">No checklist items yet.</p>
                ) : (
                  task.subtasks.map(sub => (
                    <div 
                      key={sub.id} 
                      className="flex items-center justify-between bg-[rgba(22,163,74,0.04)] hover:bg-[rgba(22,163,74,0.08)] rounded-xl p-3 border border-[rgba(22,163,74,0.02)] transition-all"
                    >
                      <label className="flex items-center gap-3 cursor-pointer text-[0.86rem] flex-1">
                        <input 
                          type="checkbox" 
                          checked={sub.is_completed === 1} 
                          onChange={e => toggleSub(sub.id, e.target.checked)} 
                          className="w-4 h-4 accent-[#16a34a] rounded cursor-pointer" 
                        />
                        <span className={`font-[700] ${sub.is_completed === 1 ? 'line-through text-[#797693]' : 'text-[#0f172a]'}`}>
                          {sub.title}
                        </span>
                      </label>
                      <button 
                        onClick={() => delSub(sub.id)} 
                        className="text-[#797693] hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-[14px] h-[14px]" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={addSub} className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Add checklist item..." 
                  value={newSub} 
                  onChange={e => setNewSub(e.target.value)} 
                  className="field-pill flex-1 min-h-[38px] text-[0.86rem]" 
                />
                <button 
                  type="submit" 
                  className="btn-pill-primary min-h-[38px] min-w-[38px] px-3 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Comments */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[rgba(22,163,74,0.08)] pb-2">
                <MessageSquare className="w-4 h-4 text-[#16a34a]" />
                <h3 className="font-[900] text-[0.88rem] text-[#0f172a] m-0">Comments</h3>
              </div>
              <div className="space-y-3 max-h-56 overflow-y-auto">
                {(task.comments || []).length === 0 ? (
                  <p className="text-[0.82rem] text-[#797693] italic">No comments posted yet.</p>
                ) : (
                  task.comments.map(c => (
                    <div key={c.id} className="flex gap-3 text-[0.86rem] items-start group/c">
                      <div className="w-[28px] h-[28px] rounded-full bg-[#16a34a] text-white flex items-center justify-center font-[900] text-[0.62rem] shrink-0 shadow-sm border border-[rgba(22,163,74,0.06)]">
                        {c.user_avatar || 'M'}
                      </div>
                      <div className="flex-1 bg-[rgba(22,163,74,0.04)] border border-[rgba(22,163,74,0.02)] p-3 rounded-2xl">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-[850] text-[#0f172a]">{c.user_name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[0.72rem] text-[#797693]">
                              {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <button 
                              onClick={() => delComment(c.id)} 
                              className="opacity-0 group-hover/c:opacity-100 text-[#797693] hover:text-[#dc2626] cursor-pointer transition-opacity"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-[#575470] m-0 leading-relaxed">{c.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {currentUser ? (
                <form onSubmit={addComment} className="space-y-2.5">
                  <textarea 
                    placeholder="Write a comment..." 
                    value={newComment} 
                    onChange={e => setNewComment(e.target.value)} 
                    rows="2" 
                    className="field-pill text-[0.86rem]" 
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[0.78rem] text-[#797693] font-[500]">
                      Commenting as <span className="text-[#16a34a] font-[800]">{currentUser.name}</span>
                    </span>
                    <button 
                      type="submit" 
                      disabled={!newComment.trim()} 
                      className="btn-pill-primary min-h-[36px] text-[0.82rem] disabled:opacity-50 cursor-pointer"
                    >
                      Post Comment
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-3 bg-[rgba(22,163,74,0.06)] rounded-xl text-center text-[0.82rem] text-[#797693] border border-dashed border-[rgba(22,163,74,0.16)]">
                  Select a persona at the header to write a comment.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

