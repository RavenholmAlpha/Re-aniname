export class Cleaner {
  static clean(filename: string): string {
    let clean = filename
      .replace(/\[.*?\]/g, '')
      .replace(/\(.*?\)/g, '')
      .replace(/\.mkv|\.mp4/i, '')
      .replace(/1080p|720p|4k|2160p/gi, '')
      .replace(/x264|x265|hevc|h264/gi, '')
      .replace(/aac|flac|ac3/gi, '')
      .replace(/web-dl|webrip|bluray|bdrip/gi, '')
      .trim();

    clean = clean.replace(/[\._]/g, ' ');
    clean = clean.replace(/\s+/g, ' ').trim();

    return clean;
  }
}
