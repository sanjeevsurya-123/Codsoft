import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, AlertCircle } from 'lucide-react';
import { api } from '../utils/api';
import TaskDetailsModal from '../components/TaskDetailsModal';

export default function Calendar() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [showTaskDetailModal, setShowTaskDetailModal] = useState(false);

  useEffect(() => { loadCalendarData(); }, []);

  async function loadCalendarData() {
    try {
      setLoading(true);
      const [tasksData, usersData] = await Promise.all([api.getTasks(), api.getUsers()]);
      setTasks(tasksData); setUsers(usersData);
    } catch (err) { setError(err.message || 'Failed to fetch tasks'); } finally { setLoading(false); }
  }

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDayIndex = new Date(year, month, 1).getDay();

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
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-[#0f172a] mb-2">Error</h3>
        <p className="text-[#575470] text-sm">{error}</p>
      </div>
    );
  }

  const days = [];
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = startDayIndex - 1; i >= 0; i--) {
    const prevMonthVal = month === 0 ? 12 : month;
    const prevYearVal = month === 0 ? year - 1 : year;
    days.push({ 
      dayNum: prevMonthDays - i, 
      isCurrentMonth: false, 
      dateString: `${prevYearVal}-${String(prevMonthVal).padStart(2,'0')}-${String(prevMonthDays - i).padStart(2,'0')}` 
    });
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ 
      dayNum: i, 
      isCurrentMonth: true, 
      dateString: `${year}-${String(month + 1).padStart(2,'0')}-${String(i).padStart(2,'0')}` 
    });
  }
  const remainingCells = 42 - days.length;
  for (let i = 1; i <= remainingCells; i++) {
    const nextMonthVal = month === 11 ? 1 : month + 2;
    const nextYearVal = month === 11 ? year + 1 : year;
    days.push({ 
      dayNum: i, 
      isCurrentMonth: false, 
      dateString: `${nextYearVal}-${String(nextMonthVal).padStart(2,'0')}-${String(i).padStart(2,'0')}` 
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[rgba(22,163,74,0.08)] pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-[rgba(22,163,74,0.08)] text-[#16a34a]">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-[900] text-[1.45rem] text-[#0f172a] tracking-tight">Schedules & Sprints</h2>
            <p className="text-[#575470] text-[0.82rem] mt-[2px]">Visual roadmap of active task deadlines.</p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-white border border-[rgba(22,163,74,0.10)] p-1 rounded-full shadow-sm">
          <button 
            onClick={() => setCurrentDate(new Date(year, month - 1, 1))} 
            className="p-2 rounded-full hover:bg-[rgba(22,163,74,0.08)] text-[#575470] hover:text-[#0f172a] transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-[0.82rem] font-[800] text-[#0f172a] min-w-[140px] text-center">
            {monthNames[month]} {year}
          </span>
          <button 
            onClick={() => setCurrentDate(new Date(year, month + 1, 1))} 
            className="p-2 rounded-full hover:bg-[rgba(22,163,74,0.08)] text-[#575470] hover:text-[#0f172a] transition-all cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-[28px] overflow-hidden border border-[rgba(22,163,74,0.10)] shadow-[0_12px_40px_rgba(22,163,74,0.06)]">
        <div className="grid grid-cols-7 bg-[rgba(22,163,74,0.04)] border-b border-[rgba(22,163,74,0.08)] text-center py-3.5 text-[0.68rem] font-[900] text-[#797693] uppercase tracking-wider">
          <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
        </div>
        <div className="grid grid-cols-7 divide-x divide-y divide-[rgba(22,163,74,0.08)] border-b border-r border-[rgba(22,163,74,0.08)] bg-[rgba(22,163,74,0.04)]">
          {days.map((day, idx) => {
            const dateTasks = tasks.filter(t => t.due_date && t.due_date === day.dateString);
            const isToday = new Date().toDateString() === new Date(day.dateString).toDateString();
            return (
              <div 
                key={idx} 
                className={`min-h-[120px] p-2 flex flex-col justify-between transition-all ${
                  day.isCurrentMonth ? 'bg-white' : 'bg-[#fafaf8]/50'
                } ${isToday ? 'bg-[rgba(99,102,241,0.02)]' : ''}`}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className={`text-[0.72rem] font-[800] flex items-center justify-center w-6 h-6 rounded-full ${
                    isToday 
                      ? 'bg-[#0f172a] text-white font-[900] shadow-md shadow-[#0f172a]/10' 
                      : day.isCurrentMonth ? 'text-[#0f172a]' : 'text-[#b3b3ac]'
                  }`}>
                    {day.dayNum}
                  </span>
                </div>
                <div className="flex-1 space-y-1.5 overflow-y-auto pr-0.5 max-h-[80px]">
                  {dateTasks.map(t => (
                    <button 
                      key={t.id} 
                      onClick={(e) => { e.stopPropagation(); setActiveTaskId(t.id); setShowTaskDetailModal(true); }}
                      className={`w-full text-left text-[0.7rem] font-[800] px-2.5 py-[5px] rounded-xl border transition-all truncate cursor-pointer ${
                        t.status === 'Done' ? 'bg-[#eefcf7] text-[#1e7e5d] border-[rgba(30,126,93,0.12)] line-through' :
                        t.priority === 'High' ? 'bg-[#fdf2f2] text-[#c83c3c] border-[rgba(200,60,60,0.12)] hover:bg-[#fde8e8]' :
                        t.priority === 'Medium' ? 'bg-[#fffbf0] text-[#c67e1a] border-[rgba(198,126,26,0.12)] hover:bg-[#fff9e6]' :
                        'bg-[rgba(22,163,74,0.06)] text-[#575470] border-[rgba(22,163,74,0.10)] hover:bg-[rgba(22,163,74,0.10)]'
                      }`} 
                      title={`${t.project_name}: ${t.title}`}
                    >
                      {t.title}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <TaskDetailsModal 
        taskId={activeTaskId} 
        isOpen={showTaskDetailModal}
        onClose={() => { setShowTaskDetailModal(false); setActiveTaskId(null); loadCalendarData(); }}
        onTaskUpdated={loadCalendarData} 
        currentUser={null} 
        users={users} 
      />
    </div>
  );
}

