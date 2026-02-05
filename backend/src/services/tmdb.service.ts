import axios from 'axios';
import { configManager } from '../config';
import { logger } from '../utils/logger';

interface TMDBResult {
  id: number;
  name?: string;
  title?: string;
  first_air_date?: string;
  release_date?: string;
  overview: string;
}

export class TMDBService {

  private get config() {
      return configManager.get();
  }

  async searchTV(query: string, year?: string): Promise<TMDBResult[]> {
    const apiKey = this.config.TMDB_API_KEY;
    if (!apiKey) {
      logger.warn('TMDB API Key is missing');
      return [];
    }
    try {
      const params: any = {
        api_key: apiKey,
        query,
        language: 'zh-CN',
      };
      if (year) params.first_air_date_year = year;

      const response = await axios.get(`${this.config.TMDB_BASE_URL}/search/tv`, { params });
      return response.data.results;
    } catch (error) {
      logger.error('TMDB Search TV Error:', error);
      return [];
    }
  }

  async searchMovie(query: string, year?: string): Promise<TMDBResult[]> {
    const apiKey = this.config.TMDB_API_KEY;
    if (!apiKey) {
        logger.warn('TMDB API Key is missing');
        return [];
    }
    try {
      const params: any = {
        api_key: apiKey,
        query,
        language: 'zh-CN',
      };
      if (year) params.year = year;

      const response = await axios.get(`${this.config.TMDB_BASE_URL}/search/movie`, { params });
      return response.data.results;
    } catch (error) {
      logger.error('TMDB Search Movie Error:', error);
      return [];
    }
  }
}

export const tmdbService = new TMDBService();
