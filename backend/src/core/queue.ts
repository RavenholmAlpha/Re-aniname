import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import { TaskDTO, renamerService } from './renamer.service';
import { logger } from '../utils/logger';

class TaskQueue extends EventEmitter {
  private queue: TaskDTO[] = [];
  private processing = false;

  constructor() {
    super();
  }

  add(path: string, tags: string[] = [], isAnime: boolean = false): TaskDTO {
    const task: TaskDTO = {
      id: uuidv4(),
      path,
      tags,
      isAnime,
      status: 'pending',
    };
    this.queue.push(task);
    this.emit('task_added', task);
    this.processNext();
    return task;
  }

  getTasks(): TaskDTO[] {
    return this.queue;
  }

  private async processNext() {
    if (this.processing || this.queue.length === 0) return;

    const task = this.queue.find(t => t.status === 'pending');
    if (!task) return;

    this.processing = true;
    task.status = 'processing';
    this.emit('task_update', task);

    try {
      await renamerService.process(task);
      task.status = 'completed';
    } catch (error: any) {
      task.status = 'failed';
      task.error = error.message;
    } finally {
      this.emit('task_update', task);
      this.processing = false;
      this.processNext();
    }
  }
}

export const taskQueue = new TaskQueue();
