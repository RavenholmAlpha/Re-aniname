import { Router } from 'express';
import { TaskController } from './controllers/task.controller';
import { ConfigController } from './controllers/config.controller';

const router = Router();

router.get('/tasks', TaskController.getTasks);
router.post('/tasks', TaskController.createTask);
router.post('/webhook/qbittorrent', TaskController.webhook);

router.get('/config', ConfigController.getConfig);
router.put('/config', ConfigController.updateConfig);

export default router;
