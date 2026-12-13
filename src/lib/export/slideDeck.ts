/** A slide deck to download as PowerPoint. */
export interface SlideExport {
  title: string;
  subtitle?: string;
  slides: {
    title: string;
    bullets: string[];
    notes: string;
    /** A PNG data URL, placed beside the bullets. */
    image?: string | null;
  }[];
}
