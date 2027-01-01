import type { ReactNode } from "react";
import ErrorState from "../../components/admin/ErrorState";
import SkeletonRows from "../../components/admin/SkeletonRows";
import type { Loaded } from "../../components/common/useLoad";

interface Props<T> {
  title: string;
  description: string;
  source: Loaded<T>;
  errorText: string;
  link?: ReactNode;
  children: (data: T) => ReactNode;
}

/** Khung của một mục trên dashboard, tự lo lúc đang tải và lúc lỗi. */
export default function Panel<T>({
  title,
  description,
  source: { data, state, reload },
  errorText,
  link,
  children,
}: Props<T>) {
  return (
    <section className="ad-card" aria-busy={state === "loading"}>
      <div className="ad-card-head">
        <h2>{title}</h2>
        {link}
        <p>{description}</p>
      </div>
      {state === "error" ? (
        <ErrorState text={errorText} onRetry={() => void reload()} />
      ) : data === null ? (
        <SkeletonRows count={4} />
      ) : (
        <div className="ad-card-body">{children(data)}</div>
      )}
    </section>
  );
}
