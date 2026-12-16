import React, { useState, useEffect } from 'react';
import { Calendar, Clock, GitCommit, UserCheck, AlertCircle, RefreshCw, CheckSquare, Plus, Trash2, Edit2, X } from 'lucide-react';
import { safeStorage } from '../utils';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'todo' | 'in_progress' | 'review' | 'done';
  dependencies: string[]; // IDs of other tasks
  assignedPersona?: string;
  recurring?: string;
  dueDate?: string;
}

export default function AdvancedTaskBoard() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = safeStorage.getItem('prompt_tasks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return [
      {
        id: 'task-1',
        title: 'Analyze EU AI Act Mappings',
        description: 'Review the OSCAL profile for GDPR compliance on prompt generation.',
        priority: 'high',
        status: 'in_progress',
        dependencies: [],
        assignedPersona: 'Compliance Lead',
        dueDate: '2026-05-10',
      },
      {
        id: 'task-2',
        title: 'Implement Recurring Daily Feedback Loop',
        description: 'Active learning ingestion script that integrates RLHF scores into the main model fine-tuning bucket.',
        priority: 'medium',
        status: 'todo',
        dependencies: ['task-1'],
        assignedPersona: 'ML Engineer',
        recurring: 'Daily',
      },
      {
        id: 'task-3',
        title: 'TLA+ Verification of Prompt #442',
        description: 'Ensure invariant G_SRI < MAX is tested specifically after variable drift.',
        priority: 'critical',
        status: 'todo',
        dependencies: [],
        assignedPersona: 'Safety Engineer',
        dueDate: '2026-05-12',
      }
    ];
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [status, setStatus] = useState<Task['status']>('todo');
  const [dueDate, setDueDate] = useState('');
  const [assignedPersona, setAssignedPersona] = useState('');
  const [dependencies, setDependencies] = useState<string[]>([]);

  useEffect(() => {
    safeStorage.setItem('prompt_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    (window as any).triggerNewTaskboardTask = () => {
      handleOpenModal();
    };
    return () => {
      delete (window as any).triggerNewTaskboardTask;
    };
  }, []);

  const handleMoveTask = (id: string, direction: 'up' | 'down', e: React.MouseEvent) => {
    e.stopPropagation();
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return;
    
    const task = tasks[taskIndex];
    // Find all tasks in the same column
    const colTasks = tasks.filter(t => t.status === task.status);
    const subIndex = colTasks.findIndex(t => t.id === id);
    
    if (direction === 'up' && subIndex === 0) return;
    if (direction === 'down' && subIndex === colTasks.length - 1) return;
    
    const targetSubIndex = direction === 'up' ? subIndex - 1 : subIndex + 1;
    const targetTask = colTasks[targetSubIndex];
    
    const targetGlobalIndex = tasks.findIndex(t => t.id === targetTask.id);
    
    // Swap the tasks in the global array
    const newTasks = [...tasks];
    newTasks[taskIndex] = targetTask;
    newTasks[targetGlobalIndex] = task;
    
    setTasks(newTasks);
  };

  const handleDragStart = (id: string, e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDropOnColumn = (targetStatus: Task['status'], e: React.DragEvent) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;
    
    setTasks(prevTasks => prevTasks.map(t => t.id === taskId ? { ...t, status: targetStatus } : t));
  };

  const priorityColors = {
    low: 'bg-blue-100 text-blue-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800'
  };

  const columnTitles = {
    todo: 'To Do',
    in_progress: 'In Progress',
    review: 'In Review',
    done: 'Completed'
  };

  const handleOpenModal = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setStatus(task.status);
      setDueDate(task.dueDate || '');
      setAssignedPersona(task.assignedPersona || '');
      setDependencies(task.dependencies || []);
    } else {
      setEditingTask(null);
      setTitle('');
      setDescription('');
      setPriority('medium');
      setStatus('todo');
      setDueDate('');
      setAssignedPersona('');
      setDependencies([]);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSaveTask = () => {
    if (!title.trim()) return;

    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? {
        ...t,
        title,
        description,
        priority,
        status,
        dueDate,
        assignedPersona,
        dependencies
      } : t));
    } else {
      const newTask: Task = {
        id: `task-${Date.now()}`,
        title,
        description,
        priority,
        status,
        dueDate,
        assignedPersona,
        dependencies
      };
      setTasks([...tasks, newTask]);
    }
    handleCloseModal();
  };

  const handleDeleteTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(window.confirm('Are you sure you want to delete this task?')) {
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-zinc-50 border-t border-zinc-200" aria-label="Advanced Task Board">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-zinc-900" tabIndex={0}>Prompt Engineering Kanban & Priorities</h2>
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Task
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {(Object.keys(columnTitles) as Array<keyof typeof columnTitles>).map(colStatus => (
            <div 
              key={colStatus} 
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDropOnColumn(colStatus, e)}
              className="bg-zinc-100 rounded-xl p-4 shadow-inner min-h-[400px] transition-colors duration-200" 
              aria-labelledby={`column-${colStatus}`}
            >
              <h3 id={`column-${colStatus}`} className="font-semibold text-zinc-700 mb-4 uppercase text-xs tracking-wider flex justify-between items-center">
                <span>{columnTitles[colStatus]}</span>
                <span className="bg-zinc-200 text-zinc-600 px-2 py-0.5 rounded-full">{tasks.filter(t => t.status === colStatus).length}</span>
              </h3>
              <div className="space-y-4">
                {tasks.filter(t => t.status === colStatus).map((task, idx) => (
                  <div 
                    key={task.id} 
                    onClick={() => handleOpenModal(task)}
                    draggable={true}
                    onDragStart={(e) => handleDragStart(task.id, e)}
                    className="group bg-white p-4 rounded-lg shadow-sm border border-zinc-200 hover:border-indigo-300 transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500 relative select-none" 
                    tabIndex={0}
                  >
                    <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => handleMoveTask(task.id, 'up', e)}
                        title="Move Up"
                        className="p-1 bg-white hover:bg-zinc-100 rounded text-zinc-500 hover:text-indigo-600 border border-zinc-200 transition-colors"
                      >
                        <span className="font-extrabold text-[10px] block px-0.5">↑</span>
                      </button>
                      <button 
                        onClick={(e) => handleMoveTask(task.id, 'down', e)}
                        title="Move Down"
                        className="p-1 bg-white hover:bg-zinc-100 rounded text-zinc-500 hover:text-indigo-600 border border-zinc-200 transition-colors"
                      >
                        <span className="font-extrabold text-[10px] block px-0.5">↓</span>
                      </button>
                      <button 
                        onClick={(e) => handleDeleteTask(task.id, e)}
                        title="Delete Task"
                        className="p-1 bg-white hover:bg-red-50 rounded text-zinc-400 hover:text-red-500 border border-zinc-200 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex justify-between items-start mb-2 pr-20">
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${priorityColors[task.priority]}`} aria-label={`Priority: ${task.priority}`}>
                        {task.priority}
                      </span>
                      {task.recurring && (
                        <span className="text-zinc-500 text-xs flex items-center gap-1" aria-label={`Recurring: ${task.recurring}`}>
                          <RefreshCw className="w-3 h-3" /> {task.recurring}
                        </span>
                      )}
                    </div>
                    <h4 className="font-medium text-sm text-zinc-900 mb-1 leading-tight pr-4">{task.title}</h4>
                    {task.description && <p className="text-xs text-zinc-500 line-clamp-2 mb-3">{task.description}</p>}
                    
                    <div className="flex flex-col gap-2 mt-auto pt-2 border-t border-zinc-50">
                      {task.dependencies && task.dependencies.length > 0 && (
                        <div className="flex items-center gap-1 text-[10px] text-amber-600 font-medium" aria-label="Has dependencies">
                          <GitCommit className="w-3 h-3" /> {task.dependencies.length} dependencies
                        </div>
                      )}
                      
                      <div className="flex flex-wrap items-center justify-between text-zinc-500 text-xs gap-2 pt-1 border-t border-zinc-100">
                        {task.assignedPersona && (
                          <div className="flex items-center gap-1" aria-label={`Assigned persona: ${task.assignedPersona}`}>
                            <UserCheck className="w-3 h-3" />
                            <span className="truncate max-w-[100px]">{task.assignedPersona}</span>
                          </div>
                        )}
                        {task.dueDate && (
                          <div className="flex items-center gap-1" aria-label={`Due date: ${task.dueDate}`}>
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-4 border-b border-zinc-200">
              <h3 className="text-lg font-semibold text-zinc-900">{editingTask ? 'Edit Task' : 'New Task'}</h3>
              <button onClick={handleCloseModal} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-4 flex-1">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={e => setTitle(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-md border border-zinc-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Task title..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Description</label>
                <textarea 
                  value={description} 
                  onChange={e => setDescription(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-md border border-zinc-300 focus:ring-2 focus:ring-indigo-500 outline-none min-h-[80px]"
                  placeholder="Task description..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Status</label>
                  <select 
                    value={status} 
                    onChange={e => setStatus(e.target.value as any)}
                    className="w-full text-sm px-3 py-2 rounded-md border border-zinc-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {Object.keys(columnTitles).map(k => (
                      <option key={k} value={k}>{columnTitles[k as keyof typeof columnTitles]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Priority</label>
                  <select 
                    value={priority} 
                    onChange={e => setPriority(e.target.value as any)}
                    className="w-full text-sm px-3 py-2 rounded-md border border-zinc-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Due Date</label>
                  <input 
                    type="date" 
                    value={dueDate} 
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full text-sm px-3 py-2 rounded-md border border-zinc-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-zinc-700 mb-1">Assigned To</label>
                  <input 
                    type="text" 
                    value={assignedPersona} 
                    onChange={e => setAssignedPersona(e.target.value)}
                    className="w-full text-sm px-3 py-2 rounded-md border border-zinc-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="e.g. ML Engineer"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Dependencies</label>
                  <select 
                    multiple
                    value={dependencies} 
                    onChange={e => {
                      const options = Array.from(e.target.selectedOptions, option => option.value);
                      setDependencies(options);
                    }}
                    className="w-full text-sm px-3 py-2 rounded-md border border-zinc-300 focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px]"
                  >
                    {tasks.filter(t => t.id !== editingTask?.id).map(t => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                  <p className="text-xs text-zinc-500 mt-1">Hold Cmd/Ctrl to select multiple</p>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-zinc-200 bg-zinc-50 flex justify-end gap-3">
              <button 
                onClick={handleCloseModal}
                className="px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-300 rounded-md hover:bg-zinc-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveTask}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50 cursor-pointer"
                disabled={!title.trim()}
              >
                Save Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
