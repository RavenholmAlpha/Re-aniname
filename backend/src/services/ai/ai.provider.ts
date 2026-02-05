export interface MappingResult {
  mappings: {
    original_filename: string;
    season_number: number;
    episode_number: number;
    title?: string;
  }[];
  confidence: "High" | "Medium" | "Low";
}

export interface AIProvider {
  analyze(filenames: string[], showName: string): Promise<MappingResult>;
}
