import type { ReactNode } from "react";

export interface Command {
  id: string;
  label: string;
  hint?: string;
  icon: ReactNode;
  soon?: boolean;
  run: () => void;
}

interface Section {
  title: string;
  items: Command[];
}

/** Bỏ nhóm rỗng và đánh số liên tục để phím mũi tên đi qua mọi nhóm. */
export const buildSections = (sections: Section[]) => {
  let start = 0;
  return sections.flatMap((section) => {
    if (section.items.length === 0) return [];
    const numbered = { ...section, start };
    start += section.items.length;
    return [numbered];
  });
};
