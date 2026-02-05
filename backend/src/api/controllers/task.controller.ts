import { Request, Response } from 'express';
import { taskQueue } from '../../core/queue';

export class TaskController {
  static getTasks(req: Request, res: Response) {
    const tasks = taskQueue.getTasks();
    res.json({
        success: true,
        data: tasks
    });
  }

  static createTask(req: Request, res: Response) {
    const { path, isAnime } = req.body;
    if (!path) {
      return res.status(400).json({ success: false, error: 'Path is required' });
    }
    const task = taskQueue.add(path, [], isAnime);
    res.json({ success: true, data: task });
  }

  static webhook(req: Request, res: Response) {
    const { path, tags, category } = req.body;

    if (!path) {
       return res.status(400).json({ success: false, error: 'Path is required' });
    }

    const tagList = tags ? tags.split(',') : [];
    const isAnime = category?.toLowerCase().includes('anime') || false;

    const task = taskQueue.add(path, tagList, isAnime);

    res.json({ success: true, data: task });
  }
}
