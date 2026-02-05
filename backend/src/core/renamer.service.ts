import path from 'path';
import fs from 'fs-extra';
import { tmdbService } from '../services/tmdb.service';
import { aiService } from '../services/ai/openai.service';
import { Cleaner } from './cleaner';
import { logger } from '../utils/logger';
import { configManager } from '../config';

export type MediaType = 'TV' | 'MOVIE';

export interface TaskDTO {
  id: string;
  path: string;
  isAnime?: boolean;
  tags?: string[];
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error?: string;
}

export class RenamerService {

  private get config() {
      return configManager.get();
  }

  async process(task: TaskDTO): Promise<void> {
    logger.info(`Processing task: ${task.id} for path: ${task.path}`);

    try {
      if (!await fs.pathExists(task.path)) {
        throw new Error(`Path does not exist: ${task.path}`);
      }

      const stats = await fs.stat(task.path);
      const files: string[] = [];

      if (stats.isDirectory()) {
        const allFiles = await fs.readdir(task.path);
        files.push(...allFiles.filter(f => /\.(mkv|mp4|avi)$/i.test(f)).map(f => path.join(task.path, f)));
      } else {
        files.push(task.path);
      }

      if (files.length === 0) {
        logger.warn('No video files found');
        return;
      }

      const firstFile = path.basename(files[0]);
      const cleanedName = Cleaner.clean(firstFile);
      const mediaType = this.detectType(firstFile);

      logger.info(`Detected type: ${mediaType}, Cleaned name: ${cleanedName}`);

      if (mediaType === 'TV') {
          await this.processTV(files, cleanedName);
      } else {
          await this.processMovie(files, cleanedName);
      }

    } catch (error: any) {
      logger.error(`Error processing task ${task.id}:`, error);
      throw error;
    }
  }

  private detectType(filename: string): MediaType {
    if (/season|s\d{1,2}|ep?\d{1,3}/i.test(filename)) {
        return 'TV';
    }
    return 'MOVIE';
  }

  private async processTV(filePaths: string[], queryName: string) {
      const results = await tmdbService.searchTV(queryName);
      if (results.length === 0) {
          logger.warn(`No TMDB results found for TV: ${queryName}`);
          return;
      }
      const show = results[0];
      logger.info(`Matched TV Show: ${show.name} (${show.first_air_date})`);

      // Prepare files for analysis
      const fileMap: { [key: string]: string } = {};
      const fileNames: string[] = [];

      for (const fp of filePaths) {
          const name = path.basename(fp);
          fileMap[name] = fp;
          fileNames.push(name);
      }

      let mappings: { original_filename: string; season_number: number; episode_number: number }[] = [];

      // 1. Try Regex first
      let regexSuccess = true;
      for (const filename of fileNames) {
          const sMatch = filename.match(/s(\d{1,2})/i);
          const eMatch = filename.match(/e(\d{1,3})/i) || filename.match(/ep?(\d{1,3})/i);

          if (sMatch && eMatch) {
              mappings.push({
                  original_filename: filename,
                  season_number: parseInt(sMatch[1]),
                  episode_number: parseInt(eMatch[1]),
              });
          } else {
              regexSuccess = false;
          }
      }

      // 2. Fallback to AI if Regex failed and AI is enabled
      if (!regexSuccess) {
          if (this.config.AI_ENABLED) {
              logger.info('Regex failed for some files. Attempting AI analysis...');
              const aiResult = await aiService.analyze(fileNames, show.name || queryName);
              if (aiResult.confidence !== 'Low' && aiResult.mappings.length > 0) {
                  mappings = aiResult.mappings;
              } else {
                  logger.warn('AI analysis failed or low confidence.');
              }
          } else {
              logger.warn('Regex failed and AI is disabled. Skipping files that could not be parsed.');
          }
      }

      // 3. Process mappings
      for (const mapping of mappings) {
          const filePath = fileMap[mapping.original_filename];
          if (!filePath) continue;

          const ext = path.extname(mapping.original_filename);
          const year = show.first_air_date ? show.first_air_date.split('-')[0] : '';
          const showDir = `${show.name} (${year})`;
          const seasonDir = `Season ${mapping.season_number}`;
          const newName = `S${mapping.season_number.toString().padStart(2, '0')}E${mapping.episode_number.toString().padStart(2, '0')} - ${show.name}${ext}`;

          const targetDir = path.join(path.dirname(filePath), 'organized', showDir, seasonDir);
          const targetPath = path.join(targetDir, newName);

          await this.moveOrLink(filePath, targetPath);
      }
  }

  private async processMovie(filePaths: string[], queryName: string) {
       const results = await tmdbService.searchMovie(queryName);
       if (results.length === 0) {
           logger.warn(`No TMDB results found for Movie: ${queryName}`);
           return;
       }
       const movie = results[0];
       logger.info(`Matched Movie: ${movie.title} (${movie.release_date})`);

       for (const filePath of filePaths) {
           const ext = path.extname(filePath);
           const year = movie.release_date ? movie.release_date.split('-')[0] : '';
           const movieDir = `${movie.title} (${year})`;
           const newName = `${movie.title} (${year})${ext}`;

           const targetDir = path.join(path.dirname(filePath), 'organized', movieDir);
           const targetPath = path.join(targetDir, newName);

           await this.moveOrLink(filePath, targetPath);
       }
  }

  private async moveOrLink(src: string, dest: string) {
      try {
          await fs.ensureDir(path.dirname(dest));
          if (await fs.pathExists(dest)) {
              logger.warn(`Destination exists, skipping: ${dest}`);
              return;
          }

          const mode = this.config.FILE_OP_MODE;
          if (mode === 'move') {
              await fs.move(src, dest);
              logger.info(`Moved: ${src} -> ${dest}`);
          } else if (mode === 'copy') {
              await fs.copy(src, dest);
              logger.info(`Copied: ${src} -> ${dest}`);
          } else {
              await fs.link(src, dest);
              logger.info(`Linked: ${src} -> ${dest}`);
          }
      } catch (err) {
          logger.error(`Failed to ${this.config.FILE_OP_MODE} ${src} to ${dest}`, err);
      }
  }
}

export const renamerService = new RenamerService();
