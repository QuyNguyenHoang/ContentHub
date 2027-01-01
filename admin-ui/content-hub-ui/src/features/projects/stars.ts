/** Số sao lấy từ trang công khai của GitHub. Không lấy được thì bỏ qua, trang vẫn đủ nghĩa. */
export const readStars = async (
  repo: string,
  signal: AbortSignal,
): Promise<number | null> => {
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { stargazers_count?: unknown };
    return typeof data.stargazers_count === "number"
      ? data.stargazers_count
      : null;
  } catch {
    return null;
  }
};
