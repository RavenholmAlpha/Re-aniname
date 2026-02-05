import { Request, Response } from 'express';
import { configManager } from '../../config';

export class ConfigController {
  static getConfig(req: Request, res: Response) {
    const currentConfig = configManager.get();

    // Mask sensitive keys
    const safeConfig = {
      ...currentConfig,
      TMDB_API_KEY: currentConfig.TMDB_API_KEY ? '******' : undefined,
      OPENAI_API_KEY: currentConfig.OPENAI_API_KEY ? '******' : undefined,
    };
    res.json({ success: true, data: safeConfig });
  }

  static updateConfig(req: Request, res: Response) {
    const newConfig = req.body;

    configManager.update(newConfig);

    const updatedConfig = configManager.get();
    res.json({ success: true, data: updatedConfig, message: 'Config updated and saved to .env' });
  }
}
