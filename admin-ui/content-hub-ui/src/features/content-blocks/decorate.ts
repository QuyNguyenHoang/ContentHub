import "./decorate.css";

/** Vẽ công thức LaTeX vào phần tử. Công thức sai thì hiện nguyên chữ người viết gõ. */
export const drawMath = async (element: HTMLElement, latex: string) => {
  const [{ default: katex }] = await Promise.all([
    import("katex"),
    import("katex/dist/katex.min.css"),
  ]);
  katex.render(latex, element, {
    displayMode: true,
    throwOnError: false,
    trust: false,
    maxSize: 20,
    maxExpand: 200,
  });
};

const paintCode = async (blocks: HTMLElement[]) => {
  const { default: hljs } = await import("highlight.js/lib/common");
  for (const code of blocks) {
    const text = code.textContent ?? "";
    // Đoán ngôn ngữ của đoạn quá dài làm trang khựng lại
    if (!text.trim() || text.length > 30_000) continue;
    const language = /language-([\w-]+)/.exec(code.className)?.[1];
    const result =
      language && hljs.getLanguage(language)
        ? hljs.highlight(text, { language })
        : hljs.highlightAuto(text);
    // highlight.js đã đổi các ký tự đặc biệt nên gắn vào trang an toàn
    if (result.relevance > 2 || language) code.innerHTML = result.value;
  }
};

/** Tô màu code và vẽ công thức sau khi nội dung đã hiện. Thư viện chỉ tải khi bài cần. */
export const decorate = async (root: HTMLElement) => {
  const codes = [...root.querySelectorAll<HTMLElement>("pre code")];
  const formulas = [...root.querySelectorAll<HTMLElement>("[data-latex]")];
  await Promise.allSettled([
    codes.length > 0 ? paintCode(codes) : null,
    ...formulas.map((element) =>
      drawMath(element, element.dataset.latex ?? ""),
    ),
  ]);
};
