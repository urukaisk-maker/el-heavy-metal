import React from "react";

const FRAMES = {
  shield: ["M90 8 151 31v48c0 42-24 71-61 93C54 150 29 121 29 79V31Z"],
  diamond: ["M90 8 154 90 90 172 26 90Z"],
  orbit: ["M90 10a80 80 0 1 0 0 160a80 80 0 1 0 0-160"],
  crest: ["M90 9C112 23 132 25 151 28v48c0 43-23 73-61 96C52 149 29 119 29 76V28c19-3 39-5 61-19Z"],
  hex: ["M90 10 149 43v70l-59 57-59-57V43Z"],
  wings: ["M89 45 29 21l25 48-27 1 47 33 16-11M91 45l60-24-25 48 27 1-47 33-16-11", "M64 121q26 28 52 0"]
};

const MOTIFS = {
  wings: ["M87 78 48 54l20 30-17 4 34 12M93 78l39-24-20 30 17 4-34 12"],
  lightning: ["M101 43 63 91h27l-7 45 43-61h-27l13-32Z"],
  eclipse: ["M100 53a27 27 0 1 0 0 54a27 27 0 1 0 0-54M101 55a23 23 0 1 1-1 50"],
  hammer: ["M57 56h50v17H57zM70 73h20v47H70zM112 56h12v17h-12z"],
  blades: ["M55 52 88 86l-11 11-34-34zM125 52 92 86l11 11 34-34zM80 94l10-10 10 10-10 10z"],
  skull: ["M65 69a25 25 0 0 1 50 0v19l-8 11v12H73V99l-8-11ZM77 75h7m17 0h7m-19 13v8m9-8v8m-12 15v8h20v-8"],
  bull: ["M55 70 40 52l23 9q27-21 54 0l23-9-15 18-7 28-18 14H77L59 98ZM77 81h-1m29 0h-1M79 98q11 7 22 0"],
  spade: ["M90 48C75 67 57 76 57 91a20 20 0 0 0 33 15v23H76v8h28v-8H90v-23a20 20 0 0 0 33-15c0-15-18-24-33-43Z"],
  dragon: ["M61 62q15-17 32-8l11-15 3 20q18 5 18 23-1 23-28 25l-10 16-9-15q-23-4-25-25-1-12 8-21Zm37 11 13 5-13 4m-18 12q9 8 18 0"],
  toxin: ["M90 48v84m-36-63 72 42m0-42-72 42M75 57l30 66M105 57 75 123"],
  celtic: ["M90 56c-22-22-43 9-21 23 21 13 42-11 21-23Zm0 0c22-22 43 9 21 23-21 13-42-11-21-23Zm0 33c-22-22-43 9-21 23 21 13 42-11 21-23Zm0 0c22-22 43 9 21 23-21 13-42-11-21-23Z"],
  sword: ["M90 43 99 87 90 97 81 87ZM90 97v34m-18-24h36m-26 24h16"],
  fire: ["M91 43q4 24-12 37-8-9-7-20-22 22-19 42 3 26 37 28 33-2 37-29 3-19-17-43 1 18-11 27-1-22-8-42Zm-1 54q13 9 3 22-11-2-10-12 1-5 7-10Z"],
  wave: ["M42 93q17-22 34 0t34 0 34 0M50 109q13-15 26 0t26 0 26 0M90 50v27m-12-15 12 15 12-15"],
  crown: ["M49 72 67 91l23-34 23 34 18-19-10 44H59Zm14 52h54"],
  quill: ["M117 51q-43 6-54 43-5 20 11 28 22-10 27-33 5-19 16-38ZM66 119l50-64m-39 46 22 2m-14-17 23 3"],
  star: ["M90 45 101 76 134 77 108 97 117 129 90 111 63 129 72 97 46 77 79 76Z"],
  industrial: ["M58 58h19V43h26v15h19v24h-19v15H77V82H58Zm32 39v34m-17-17h34"],
  talon: ["M61 53q-12 29 7 53m10-58q-5 27 9 55m12-54q3 28 0 55m12-47q15 26-4 49m-38 8q19 11 39 0"],
  spiral: ["M91 54c-27-4-40 32-21 49 18 17 48 6 48-17 0-17-22-26-34-13-9 10-1 23 9 21m-3-43q28-10 43 17"],
  orbit: ["M90 59a29 18 0 1 0 0 36a29 18 0 1 0 0-36m-19 18a19 29 0 1 0 38 0a19 29 0 1 0-38 0m19-31v62"],
  vine: ["M90 130q-7-45 28-76m-18 48q-27 2-34-17 23-5 34 17m4-16q23-2 31-20-20-4-31 20m-13 42q-4-22-24-27 1 19 24 27"],
  raven: ["M50 89q18-31 51-28l25-15-4 24 17 16-28 3q-17 23-45 10l-12 13 4-20-15-3Zm63-20 15 12-17 3m-34 3 1 1"],
  horn: ["M55 86q-11-27 3-39 16 3 19 25m48 14q11-27-3-39-16 3-19 25M65 80q25-18 50 0l-5 34-20 17-20-17Zm15 10h1m18 0h1"],
  chain: ["M60 72 73 59a15 15 0 0 1 21 21L81 93m39 15-13 13a15 15 0 0 1-21-21l13-13m-21 4 23-23"],
  mask: ["M56 62q34-20 68 0l-3 42-31 23-31-23Zm16 27 14-5m12 0 14 5m-29 17q8 5 16 0"],
  sun: ["M90 54a25 25 0 1 0 0 50a25 25 0 1 0 0-50m0-15v10m0 50v11m-36-31h10m52 0h10M64 64l8 8m36 36 8 8m0-52-8 8m-36 36-8 8"]
};

export default function BandEmblem({ band }) {
  const framePaths = FRAMES[band.emblem?.frame] || FRAMES.shield;
  const motifPaths = MOTIFS[band.emblem?.motif] || MOTIFS.star;
  const initials = band.emblem?.initials || band.title.split(/\s+/).map((word) => word[0]).join("").slice(0, 3).toUpperCase();

  return (
    <span className="band-emblem" aria-hidden="true">
      <svg viewBox="0 0 180 180" focusable="false">
        {framePaths.map((path, index) => (
          <path className={index === 0 ? "band-emblem-frame" : "band-emblem-frame-accent"} d={path} key={`frame-${index}`} />
        ))}
        <path className="band-emblem-inner" d="M90 24a66 66 0 1 0 0 132a66 66 0 1 0 0-132" />
        <path className="band-emblem-orbit" d="M43 90h20m54 0h20M90 43v13m0 68v13" />
        <g className="band-emblem-motif">
          {motifPaths.map((path, index) => <path d={path} key={`motif-${index}`} />)}
        </g>
        <text className="band-emblem-monogram" x="90" y="151" textAnchor="middle">{initials}</text>
      </svg>
    </span>
  );
}
