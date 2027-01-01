import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import "./Auth.css";

interface Props {
  title: string;
  subtitle: ReactNode;
  image: string;
  /** Câu lớn và câu nhỏ đặt trên ảnh. */
  headline: string;
  caption: string;
  children: ReactNode;
}

/** Khung chung của trang đăng nhập và đăng ký: ảnh bên trái, form bên phải. */
export default function AuthLayout({
  title,
  subtitle,
  image,
  headline,
  caption,
  children,
}: Props) {
  return (
    <div className="au-page">
      <aside className="au-side">
        <img src={image} alt="" />
        <div>
          <p>{headline}</p>
          <p>{caption}</p>
        </div>
      </aside>

      <main className="au-main">
        <Link to="/" className="au-brand">
          <img src="/learning.png" alt="" width={40} height={40} />
          ContentHub
        </Link>
        <div className="au-panel">
          <header>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
