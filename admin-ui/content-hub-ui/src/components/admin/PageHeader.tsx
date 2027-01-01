import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: ReactNode;
  children?: ReactNode;
}

export default function PageHeader({ title, description, children }: Props) {
  return (
    <div className="ad-page-head">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="ad-actions">{children}</div>}
    </div>
  );
}
