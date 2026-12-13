import type { SlideDeck } from "@/store/generated/api";
import type { Picture } from "../hooks/useResourcePictures";

/** The deck as numbered slide cards; each prints on its own page, with the speaker notes when asked for. */
export function SlidesDocument({
  deck,
  showNotes,
  images = [],
}: {
  deck: SlideDeck;
  showNotes: boolean;
  images?: Picture[];
}) {
  return (
    <div>
      {deck.subtitle && <p className="text-muted-foreground">{deck.subtitle}</p>}
      <ol className="mt-4 space-y-4">
        {deck.slides.map((slide, i) => (
          <li
            key={i}
            className="bg-background break-inside-avoid rounded-lg border p-4 print:break-after-page"
          >
            <p className="text-muted-foreground text-xs">Slide {i + 1}</p>
            <h3 className="text-navy text-lg font-semibold">{slide.title}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {slide.bullets
                .filter((b) => b.trim())
                .map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
            </ul>
            {images[i] && (
              // eslint-disable-next-line @next/next/no-img-element -- a generated picture held in memory, not a file
              <img
                src={images[i]}
                alt={slide.imagePrompt}
                className="mt-3 max-h-64 rounded-md border"
              />
            )}
            {showNotes && slide.notes && (
              <p className="text-muted-foreground mt-3 border-t pt-2 text-sm">
                <span className="font-medium">Speaker notes:</span> {slide.notes}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
