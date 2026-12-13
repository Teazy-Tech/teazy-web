"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SlideDeck } from "@/store/generated/api";
import { replaceAt, without } from "../resources.edit";
import { AreaBox, TextBox } from "./EditorFields";

/** Edits the deck: its title and subtitle, and each slide's title, bullets (one per line) and speaker notes. At least one slide must stay. */
export function SlidesEditor({
  deck,
  onChange,
}: {
  deck: SlideDeck;
  onChange: (deck: SlideDeck) => void;
}) {
  const setSlide = (index: number, patch: Partial<SlideDeck["slides"][number]>) =>
    onChange({
      ...deck,
      slides: replaceAt(deck.slides, index, { ...deck.slides[index]!, ...patch }),
    });

  return (
    <div className="space-y-6">
      <TextBox
        label="Presentation subtitle"
        value={deck.subtitle}
        onChange={(subtitle) => onChange({ ...deck, subtitle })}
      />
      {deck.slides.map((slide, i) => (
        <fieldset key={i} className="space-y-3 rounded-lg border p-4">
          <legend className="px-1 text-sm font-medium">Slide {i + 1}</legend>
          <TextBox
            label={`Title of slide ${i + 1}`}
            value={slide.title}
            onChange={(title) => setSlide(i, { title })}
          />
          <AreaBox
            label={`Bullet points for slide ${i + 1}, one per line`}
            value={slide.bullets.join("\n")}
            rows={5}
            onChange={(text) => setSlide(i, { bullets: text.split("\n") })}
          />
          <AreaBox
            label={`Speaker notes for slide ${i + 1}`}
            value={slide.notes}
            rows={3}
            onChange={(notes) => setSlide(i, { notes })}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={deck.slides.length <= 1}
            onClick={() => onChange({ ...deck, slides: without(deck.slides, i) })}
          >
            <Trash2 aria-hidden />
            Remove slide {i + 1}
          </Button>
        </fieldset>
      ))}
    </div>
  );
}
