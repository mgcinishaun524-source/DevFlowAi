import React, { useState, useEffect } from 'react';
import { 
  DndContext, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragOverlay
} from '@dnd-kit/core';
import { 
  SortableContext, 
  sortableKeyboardCoordinates, 
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, GripVertical, CheckCircle2, AlertCircle, Smile } from 'lucide-react';
import { Task } from '../types';
import { cn } from '../lib/utils';
import { collection, onSnapshot, query, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { joinProject, emitTaskUpdate, getSocket } from '../services/socketService';

interface SortableTaskCardProps {
  task: Task;
  remoteUser?: string;
}

function SortableTaskCard({ task, remoteUser }: SortableTaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const priorityColors = {
    low: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    medium: 'text-amber-600 bg-amber-50 border-amber-100',
    high: 'text-rose-600 bg-rose-50 border-rose-100',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-white p-4 rounded-xl border border-brand-border group hover:border-brand-accent transition-all duration-200 shadow-sm relative overflow-hidden",
        remoteUser && "border-indigo-200 bg-indigo-50/10"
      )}
    >
      {remoteUser && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex flex-col items-center justify-center z-20">
          <div className="bg-indigo-600 px-2 py-0.5 rounded-full shadow-sm">
            <span className="text-[8px] font-semibold text-white uppercase tracking-wider">
              {remoteUser} is moving...
            </span>
          </div>
        </div>
      )}
      
      <div className="flex items-start justify-between mb-3">
        <span className={cn("text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border", priorityColors[task.priority] || priorityColors.medium)}>
          {task.priority || 'medium'}
        </span>
        <div {...attributes} {...listeners} className="cursor-grab text-slate-350 hover:text-brand-accent transition-colors">
          <GripVertical size={13} strokeWidth={2.5} />
        </div>
      </div>
      
      <h4 className="text-xs font-bold text-slate-900 mb-1.5 font-sans leading-tight">{task.title}</h4>
      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{task.description}</p>
    </div>
  );
}

export default function KanbanBoard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [remoteDragging, setRemoteDragging] = useState<{[key: string]: string}>({}); // taskId -> userName
  const [projectId] = useState('demo-project');
  const [mobileActiveColumn, setMobileActiveColumn] = useState<string>('all');

  const [activeUsers, setActiveUsers] = useState<{ userId: string, displayName: string }[]>([]);

  useEffect(() => {
    if (user) {
      joinProject(projectId, user.uid, user.displayName || 'Cooperative Partner');
    }
    
    const q = query(collection(db, 'projects', projectId, 'tasks'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
      setTasks(tasksData);
    });

    const socket = getSocket();
    socket.on('task-updated', (data) => {
      console.log('Real-time task synchronization:', data);
    });

    socket.on('presence-update', (users) => {
      setActiveUsers(users);
    });

    socket.on('task-dragging', (data: { taskId: string, userName: string }) => {
      setRemoteDragging(prev => ({ ...prev, [data.taskId]: data.userName }));
    });

    socket.on('task-dropped', (taskId: string) => {
      setRemoteDragging(prev => {
        const next = { ...prev };
        delete next[taskId];
        return next;
      });
    });

    return () => {
      unsubscribe();
      socket.off('task-updated');
      socket.off('presence-update');
      socket.off('task-dragging');
      socket.off('task-dropped');
    };
  }, [projectId, user]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const columns = [
    { id: 'todo', title: 'Goals & Backlog' },
    { id: 'in-progress', title: 'In Discussion / Active' },
    { id: 'done', title: 'Completed Milestones' },
  ];

  const handleDragStart = (event: any) => {
    const taskId = event.active.id;
    setActiveId(taskId);
    getSocket().emit('task-dragging', { projectId, taskId, userName: user?.displayName || 'Teammate' });
  };

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    const taskId = active.id;
    
    getSocket().emit('task-dropped', { projectId, taskId });

    if (!over) {
      setActiveId(null);
      return;
    }

    const activeTask = tasks.find(t => t.id === active.id);
    const overId = over.id;

    let newStatus = overId;
    if (!['todo', 'in-progress', 'done'].includes(overId)) {
      const overTask = tasks.find(t => t.id === overId);
      newStatus = overTask?.status || activeTask?.status;
    }

    if (activeTask && activeTask.status !== newStatus) {
      const taskRef = doc(db, 'projects', projectId, 'tasks', activeTask.id);
      await updateDoc(taskRef, { status: newStatus });
      emitTaskUpdate(projectId, activeTask.id, newStatus as string);
    }

    setActiveId(null);
  };

  const addTask = async (status: string) => {
    const title = window.prompt('Enter a short title for this new item:');
    if (!title) return;

    const description = window.prompt('Enter details or notes for this task (optional):') || 'Brief overview details added...';
    const priorityChoice = window.prompt('Priority level? (low / medium / high)', 'medium') || 'medium';
    const priority = ['low', 'medium', 'high'].includes(priorityChoice.toLowerCase()) ? priorityChoice.toLowerCase() : 'medium';

    await addDoc(collection(db, 'projects', projectId, 'tasks'), {
      projectId,
      title,
      description,
      status,
      priority,
      createdAt: serverTimestamp(),
    });
  };

  return (
    <div className="h-full flex flex-col space-y-4 sm:space-y-6 p-3 sm:p-6 overflow-y-auto bg-slate-50/50 custom-scrollbar">
      {/* Friendly Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm">
        <div>
          <span className="p-1 px-3 rounded-full text-[10px] font-bold bg-indigo-50 text-brand-accent flex items-center gap-1.5 w-fit mb-2">
            <CheckCircle2 size={12} className="text-indigo-600 animate-pulse" />
            Cooperative Tasks & Planning
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Project Milestone Planner</h2>
          <p className="text-xs text-slate-500 max-w-xl">
            Coordinating together is easy. Drag any task card between columns to adjust priorities in real-time. Changes sync with all partners instantly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold">In Workspace:</span>
            <div className="flex -space-x-1.5">
              {activeUsers.length > 0 ? (
                activeUsers.map((u, i) => (
                  <div 
                    key={u.userId + i} 
                    title={`${u.displayName} is active`}
                    className="w-7 h-7 rounded-full bg-indigo-100 border border-white flex items-center justify-center text-[9px] font-extrabold text-indigo-700 animate-pulse"
                  >
                    {u.displayName?.substring(0, 1).toUpperCase() || 'P'}
                  </div>
                ))
              ) : (
                <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[9px] text-slate-400">
                  <Smile size={12} />
                </div>
              )}
            </div>
          </div>
          
          <button 
            onClick={() => addTask('todo')}
            className="bg-brand-accent hover:opacity-95 text-white font-sans font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-100 cursor-pointer flex items-center gap-1.5 hover:scale-105"
          >
            <Plus size={14} strokeWidth={2.5} />
            Create Milestone
          </button>
        </div>
      </div>

      {/* Mobile Columns Segment Selector */}
      <div className="md:hidden flex bg-white border border-brand-border p-1 rounded-xl shadow-sm gap-1">
        {[
          { id: 'all', label: 'Show All' },
          { id: 'todo', label: 'Backlog' },
          { id: 'in-progress', label: 'Active' },
          { id: 'done', label: 'Completed' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setMobileActiveColumn(tab.id)}
            className={cn(
              "flex-1 text-center py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer",
              mobileActiveColumn === tab.id
                ? "bg-brand-accent text-white shadow-sm"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Boards Area */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 min-h-0">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {columns
            .filter(col => mobileActiveColumn === 'all' || col.id === mobileActiveColumn)
            .map(column => (
            <div key={column.id} className="bg-white rounded-2xl border border-brand-border shadow-sm flex flex-col min-h-[450px]">
              <div className="p-4 flex items-center justify-between border-b border-brand-border bg-slate-50/50 rounded-t-2xl">
                <div className="flex items-center gap-2.5">
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    column.id === 'todo' ? "bg-indigo-500" : column.id === 'in-progress' ? "bg-amber-500" : "bg-emerald-500"
                  )}></div>
                  <h3 className="text-xs font-bold text-slate-800 font-sans">{column.title}</h3>
                  <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {tasks.filter(t => t.status === column.id).length}
                  </span>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    addTask(column.id);
                  }}
                  className="text-slate-400 hover:text-brand-accent p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Plus size={15} strokeWidth={2.5} />
                </button>
              </div>
              
              <div className="p-4 flex-1 overflow-y-auto space-y-4 custom-scrollbar bg-slate-50/20 rounded-b-2xl">
                <SortableContext
                  items={tasks.filter(t => t.status === column.id).map(t => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {tasks.filter(t => t.status === column.id).length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center py-10 border border-dashed border-slate-200 rounded-xl text-center">
                      <AlertCircle size={18} className="text-slate-300 mb-1" />
                      <p className="text-[10px] text-slate-400 font-medium font-sans">No objectives here</p>
                    </div>
                  ) : (
                    tasks
                      .filter(t => t.status === column.id)
                      .map(task => (
                        <SortableTaskCard 
                          key={task.id} 
                          task={task} 
                          remoteUser={remoteDragging[task.id]}
                        />
                      ))
                  )}
                </SortableContext>
              </div>
            </div>
          ))}
          
          <DragOverlay>
            {activeId ? (
              <div className="bg-white p-4 rounded-xl border border-brand-accent shadow-lg rotate-2 scale-105 pointer-events-none">
                <h4 className="text-xs font-bold text-slate-900 leading-tight">
                  {tasks.find(t => t.id === activeId)?.title}
                </h4>
                <p className="text-[9px] text-slate-400 font-medium truncate mt-1">
                  {tasks.find(t => t.id === activeId)?.description}
                </p>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
