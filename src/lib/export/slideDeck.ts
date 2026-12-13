/** A slide deck to download as PowerPoint. */
export interface SlideExport {
  title: string;
  subtitle?: string;
  slides: { title: string; bullets: string[]; notes: string }[];
}
