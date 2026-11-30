import { Check } from "lucide-react";
import {
  STUDIO_CEREMONIES,
  STUDIO_VIBES,
  StudioCeremonyOption,
  StudioVibe,
} from "@/lib/studio";

interface CreativeBriefPanelProps {
  coupleNamesInput: string;
  onCoupleNamesChange: (value: string) => void;
  selectedCeremony: StudioCeremonyOption;
  onSelectCeremony: (ceremony: StudioCeremonyOption) => void;
  selectedVibe: StudioVibe;
  onSelectVibe: (vibe: StudioVibe) => void;
  hashtags: string[];
  activeHashtag: string;
  onSelectHashtag: (tag: string) => void;
  onGenerateHashtags: () => void;
  isGeneratingHashtags: boolean;
}

export function CreativeBriefPanel({
  coupleNamesInput,
  onCoupleNamesChange,
  selectedCeremony,
  onSelectCeremony,
  selectedVibe,
  onSelectVibe,
  hashtags,
  activeHashtag,
  onSelectHashtag,
  onGenerateHashtags,
  isGeneratingHashtags,
}: CreativeBriefPanelProps) {
  return (
    <section
      aria-label="Creative brief and hashtags"
      className="flex w-full flex-col gap-4 rounded-[16px] border border-border bg-card p-6 lg:w-[448px] lg:shrink-0"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12px] font-medium text-primary-muted">
          01 / Creative brief &amp; hashtags
        </span>
        <span className="inline-flex items-center rounded-full bg-success px-3 py-1 text-[11px] font-medium leading-none text-success-foreground">
          Auto-synced
        </span>
      </div>

      <h2 className="font-heading text-[22px] font-semibold leading-snug text-foreground">
        Couple &amp; Wedding Details
      </h2>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="couple-names-input"
          className="text-[12px] font-medium text-foreground"
        >
          Couple Names &amp; Nicknames
        </label>
        <input
          id="couple-names-input"
          type="text"
          value={coupleNamesInput}
          onChange={(e) => onCoupleNamesChange(e.target.value)}
          className="h-11 w-full rounded-[10px] border border-border-strong bg-background px-4 text-[13px] font-medium text-foreground focus:border-primary focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-[12px] font-medium text-foreground">
          Select Ceremony / Function (Optional)
        </p>
        <div className="flex flex-wrap gap-2">
          {STUDIO_CEREMONIES.map((ceremony) => {
            const active = selectedCeremony === ceremony;
            return (
              <button
                key={ceremony}
                type="button"
                onClick={() => onSelectCeremony(ceremony)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  active
                    ? "border-primary bg-secondary text-primary"
                    : "border-border bg-background text-muted-foreground hover:text-primary"
                }`}
              >
                {ceremony}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-[12px] font-medium text-foreground">Vibe / Theme</p>
        <div className="flex flex-wrap gap-2">
          {STUDIO_VIBES.map((vibe) => {
            const active = selectedVibe === vibe;
            return (
              <button
                key={vibe}
                type="button"
                onClick={() => onSelectVibe(vibe)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-primary"
                }`}
              >
                {vibe}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-1.5 rounded-[12px] border border-muhurat-border bg-muhurat p-4">
        <span className="text-[11px] font-medium text-muhurat-foreground">
          Auto-pulled from ceremony dashboard
        </span>
        <p className="text-[13px] font-semibold text-foreground tabular-nums">
          Muhurat: 16 Feb 2027, 7:30 PM IST
        </p>
        <p className="text-[12px] text-muted-foreground tabular-nums">
          Dates: 14–16 Feb 2027 &nbsp;•&nbsp; Venue: Samode Palace, Jaipur
        </p>
      </div>

      <button
        type="button"
        onClick={onGenerateHashtags}
        disabled={isGeneratingHashtags}
        className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-primary px-5 py-3 text-[14px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isGeneratingHashtags ? "Generating Hashtags..." : "Generate Hashtags"}
      </button>

      <div className="h-px w-full bg-border" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-foreground tabular-nums">
          Select Active Hashtag ({hashtags.length} generated)
        </p>
        <span className="text-[11px] font-medium text-success-foreground">
          Included in every invite
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {hashtags.map((tag) => {
          const active = activeHashtag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectHashtag(tag)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                active
                  ? "border-primary bg-secondary text-primary"
                  : "border-border bg-background text-foreground hover:border-border-strong"
              }`}
            >
              {active && <Check className="size-3.5" />}
              <span>{tag}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
