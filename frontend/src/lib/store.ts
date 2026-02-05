import { create } from 'zustand';
import { socket } from './socket';

export interface Task {
  id: string;
  path: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  isAnime: boolean;
  tags?: string[];
  error?: string;
}

export interface Log {
  level: string;
  message: string;
  timestamp: string;
}

interface AppState {
  tasks: Task[];
  logs: Log[];
  connected: boolean;

  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  addLog: (log: Log) => void;

  initSocket: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  tasks: [],
  logs: [],
  connected: false,

  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),
  updateTask: (task) => set((state) => ({
    tasks: state.tasks.map((t) => (t.id === task.id ? task : t)),
  })),
  addLog: (log) => set((state) => ({ logs: [...state.logs, log] })), // Append to end

  initSocket: () => {
    if (socket.connected) return;

    socket.connect();

    socket.on('connect', () => {
      set({ connected: true });
    });

    socket.on('disconnect', () => {
      set({ connected: false });
    });

    socket.on('log', (log: Log) => {
      get().addLog(log);
    });

    socket.on('task_update', (event: { type: string, task: Task }) => {
      if (event.type === 'added') {
        get().addTask(event.task);
      } else {
        get().updateTask(event.task);
      }
    });
  },
}));
