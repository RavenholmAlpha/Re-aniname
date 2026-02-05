import dotenv from 'dotenv';
import { z } from 'zod';
import fs from 'fs-extra';
import path from 'path';
// import { logger } from '../utils/logger'; // Circular dependency

dotenv.config();

const configSchema = z.object({
  PORT: z.string().default('3001'),
  TMDB_API_KEY: z.string().optional(),
  TMDB_BASE_URL: z.string().default('https://api.themoviedb.org/3'),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_BASE_URL: z.string().default('https://api.openai.com/v1'),
  LOG_LEVEL: z.string().default('info'),
  FILE_OP_MODE: z.enum(['link', 'move', 'copy']).default('link'),
  AI_ENABLED: z.string().transform((v) => v === 'true').default('false'),
});

type ConfigType = z.infer<typeof configSchema>;

class ConfigurationManager {
  private config: ConfigType;
  private configPath: string;

  constructor() {
    this.configPath = path.resolve(process.cwd(), '.env');
    const parsed = configSchema.safeParse(process.env);

    if (!parsed.success) {
      console.error('Invalid configuration:', parsed.error.format());
      process.exit(1);
    }
    this.config = parsed.data;
  }

  get(): ConfigType {
    return this.config;
  }

  update(newConfig: Partial<ConfigType>) {
    // 1. Update in-memory
    this.config = { ...this.config, ...newConfig };

    // 2. Persist to .env (Simple implementation)
    try {
        let envContent = '';
        if (fs.existsSync(this.configPath)) {
            envContent = fs.readFileSync(this.configPath, 'utf-8');
        }

        const lines = envContent.split('\n');
        const keys = Object.keys(newConfig);

        keys.forEach(key => {
            const val = newConfig[key as keyof ConfigType];
            const regex = new RegExp(`^${key}=.*`);
            let found = false;

            for (let i = 0; i < lines.length; i++) {
                if (regex.test(lines[i])) {
                    lines[i] = `${key}=${val}`;
                    found = true;
                    break;
                }
            }
            if (!found) {
                lines.push(`${key}=${val}`);
            }
        });

        fs.writeFileSync(this.configPath, lines.join('\n'));
        console.log('Configuration saved to .env');

    } catch (error) {
        console.error('Failed to save config to .env', error);
    }
  }
}

export const configManager = new ConfigurationManager();
export const config = configManager.get();
