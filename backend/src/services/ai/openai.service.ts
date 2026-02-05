import axios from 'axios';
import { AIProvider, MappingResult } from './ai.provider';
import { configManager } from '../../config';
import { logger } from '../../utils/logger';

export class OpenAIService implements AIProvider {

  private get config() {
      return configManager.get();
  }

  async analyze(filenames: string[], showName: string): Promise<MappingResult> {
    const apiKey = this.config.OPENAI_API_KEY;
    if (!apiKey) {
        logger.warn("OpenAI API Key missing, skipping AI analysis");
        return { mappings: [], confidence: "Low" };
    }

    const prompt = `
You are an expert file renamer for anime and TV shows.
I have a list of filenames for the show "${showName}".
Please extract the season number and episode number for each file.
Return JSON only.

Filenames:
${filenames.join('\n')}

Format:
{
  "mappings": [
    { "original_filename": "...", "season_number": 1, "episode_number": 1 }
  ],
  "confidence": "High"
}
`;

    try {
      const response = await axios.post(
        `${this.config.OPENAI_BASE_URL}/chat/completions`,
        {
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" }
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      const content = response.data.choices[0].message.content;
      return JSON.parse(content) as MappingResult;
    } catch (error) {
      logger.error('OpenAI Analysis Error:', error);
      return { mappings: [], confidence: "Low" };
    }
  }
}

export const aiService = new OpenAIService();
