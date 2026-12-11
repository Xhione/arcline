// Use-case tags shared by the filters, the product form and the setup builder.

export const TAGS = ["gaming", "work", "creative", "streaming", "travel", "wireless", "compact", "quiet", "rgb"] as const;
export type Tag = (typeof TAGS)[number];

export const TAG_LABEL: Record<Tag, string> = {
  gaming: "Gaming",
  work: "Work & study",
  creative: "Creative work",
  streaming: "Streaming",
  travel: "Travel",
  wireless: "Wireless",
  compact: "Compact",
  quiet: "Quiet",
  rgb: "RGB lighting",
};

/** The four "what is it for" tags; the rest are preferences. */
export const USES = ["gaming", "work", "creative", "streaming"] as const satisfies readonly Tag[];
export type Use = (typeof USES)[number];
export const PREFS = ["wireless", "quiet", "compact", "rgb", "travel"] as const satisfies readonly Tag[];

export const isTag = (t: string): t is Tag => (TAGS as readonly string[]).includes(t);
