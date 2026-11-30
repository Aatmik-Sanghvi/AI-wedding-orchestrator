"use client";

import { useState } from "react";
import { CreativeBriefPanel } from "@/components/studio/creative-brief-panel";
import { StudioPageHeader } from "@/components/studio/page-header";
import { PosterCanvasPanel } from "@/components/studio/poster-canvas-panel";
import {
  DEFAULT_HASHTAGS,
  PosterStyle,
  StudioCeremonyOption,
  StudioVibe,
  generateHashtagSuggestions,
} from "@/lib/studio";

export default function StudioPage() {
  const [coupleNamesInput, setCoupleNamesInput] = useState(
    "Aanya & Rohan  (Nicknames: Aaroh)"
  );
  const [selectedCeremony, setSelectedCeremony] =
    useState<StudioCeremonyOption>("Sangeet");
  const [selectedVibe, setSelectedVibe] = useState<StudioVibe>("Royal");
  const [hashtags, setHashtags] = useState<string[]>(DEFAULT_HASHTAGS);
  const [activeHashtag, setActiveHashtag] = useState<string>(
    DEFAULT_HASHTAGS[0]
  );
  const [posterStyle, setPosterStyle] = useState<PosterStyle>("Royal Heritage");
  const [posterMode, setPosterMode] = useState<"ceremony" | "full">("full");
  const [isGeneratingHashtags, setIsGeneratingHashtags] = useState(false);
  const [isGeneratingPoster, setIsGeneratingPoster] = useState(false);

  function handleGenerateHashtags() {
    setIsGeneratingHashtags(true);
    setTimeout(() => {
      const next = generateHashtagSuggestions(coupleNamesInput, selectedVibe);
      setHashtags(next);
      setActiveHashtag(next[0]);
      setIsGeneratingHashtags(false);
    }, 350);
  }

  function handleGeneratePoster(mode: "ceremony" | "full") {
    setPosterMode(mode);
    setIsGeneratingPoster(true);
    setTimeout(() => {
      setIsGeneratingPoster(false);
    }, 450);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1132px] flex-col">
      <StudioPageHeader />
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <CreativeBriefPanel
          coupleNamesInput={coupleNamesInput}
          onCoupleNamesChange={setCoupleNamesInput}
          selectedCeremony={selectedCeremony}
          onSelectCeremony={setSelectedCeremony}
          selectedVibe={selectedVibe}
          onSelectVibe={setSelectedVibe}
          hashtags={hashtags}
          activeHashtag={activeHashtag}
          onSelectHashtag={setActiveHashtag}
          onGenerateHashtags={handleGenerateHashtags}
          isGeneratingHashtags={isGeneratingHashtags}
        />
        <PosterCanvasPanel
          coupleNamesInput={coupleNamesInput}
          selectedCeremony={selectedCeremony}
          activeHashtag={activeHashtag}
          posterMode={posterMode}
          posterStyle={posterStyle}
          isGeneratingPoster={isGeneratingPoster}
          onSelectStyle={setPosterStyle}
          onGeneratePoster={handleGeneratePoster}
        />
      </div>
    </div>
  );
}
