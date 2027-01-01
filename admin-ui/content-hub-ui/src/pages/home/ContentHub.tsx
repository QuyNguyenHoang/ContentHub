import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Accordion, Col, Container, Row } from "react-bootstrap";
import {
  BsArrowRight,
  BsCheck2,
  BsEmojiSmile,
  BsHandThumbsUp,
  BsHeartFill,
  BsImage,
  BsLink45Deg,
  BsLightbulb,
  BsPauseFill,
  BsPersonPlus,
  BsPlayFill,
  BsSliders,
  BsTextCenter,
  BsTypeBold,
  BsTypeItalic,
  BsTypeUnderline,
} from "react-icons/bs";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { postApi, type PostResponse } from "../../api/content/post.api";
import { seriesApi, type SeriesResponse } from "../../api/content/series.api";
import { tagApi, type TagResponse } from "../../api/content/tag.api";
import wallTeam from "../../assets/images/home/wall-team.webp";
import wallLaptop from "../../assets/images/home/wall-laptop.webp";
import wallPair from "../../assets/images/home/wall-pair.webp";
import wallDesk from "../../assets/images/home/wall-desk.webp";
import wallShare from "../../assets/images/home/wall-share.webp";
import wallCode from "../../assets/images/home/wall-code.webp";
import wallNotes from "../../assets/images/home/wall-notes.webp";
import wallMeeting from "../../assets/images/home/wall-meeting.webp";
import wallCircuit from "../../assets/images/home/wall-circuit.webp";
import topicFrontend from "../../assets/images/home/topic-frontend.webp";
import topicBackend from "../../assets/images/home/topic-backend.webp";
import topicDatabase from "../../assets/images/home/topic-database.webp";
import topicDevops from "../../assets/images/home/topic-devops.webp";
import topicCloud from "../../assets/images/home/topic-cloud.webp";
import topicAi from "../../assets/images/home/topic-ai.webp";
import writeImage from "../../assets/images/home/write.webp";
import { useLocalStore } from "../../services/localStore";
import HomeBlocksDialog from "./HomeBlocksDialog";
import { homeStore, type HomeBlockKey } from "./homeBlocks";
import type { RootState } from "../../components/layouts/store/store";
import WelcomeGuide from "./WelcomeGuide";
import "./ContentHub.css";

/* ---------- Nội dung tĩnh ---------- */

type LoadStatus = "loading" | "ready" | "error";

const PAGE_TITLE = "Content Hub | Chuyện nghề lập trình";
const ALL_CATEGORIES = "Tất cả";
const NO_CATEGORY = "No Category"; // giá trị API trả về khi bài chưa có danh mục
const VISIBLE_POSTS = 7;
const MAX_AUTHORS = 4;
const WORDS_PER_MINUTE = 200;
const MIN_EXCERPT = 40; // ngắn hơn thì không đủ ý để trích
const COVER_TONES = 4;
const COVER_BARS = 26;

/* Mỗi mảng là một cột của tường ảnh đầu trang */
const wallColumns = [
  [
    { src: wallTeam, alt: "Nhóm lập trình viên làm việc quanh bàn gỗ" },
    { src: wallLaptop, alt: "Laptop đang mở trình soạn code cạnh chậu cây" },
    { src: wallNotes, alt: "Laptop, sổ ghi chú và tách cà phê trên bàn" },
  ],
  [
    { src: wallCode, alt: "Màn hình laptop hiển thị mã nguồn" },
    { src: wallPair, alt: "Hai người cùng xem code trên một màn hình" },
    { src: wallDesk, alt: "Góc làm việc với laptop và chồng sách" },
  ],
  [
    { src: wallMeeting, alt: "Một nhóm trao đổi trong phòng họp" },
    { src: wallCircuit, alt: "Cận cảnh một bo mạch máy tính" },
    { src: wallShare, alt: "Ba người cùng chỉ vào một chiếc laptop" },
  ],
];

const topics = [
  {
    name: "Frontend",
    image: topicFrontend,
    detail: "React, TypeScript, CSS và trải nghiệm người dùng.",
    question: "Khi nào thật sự cần useMemo?",
  },
  {
    name: "Backend",
    image: topicBackend,
    detail: ".NET, thiết kế API và kiến trúc phần mềm.",
    question: "Tách service từ lúc nào là vừa?",
  },
  {
    name: "Database",
    image: topicDatabase,
    detail: "PostgreSQL, SQL Server và tối ưu truy vấn.",
    question: "Vì sao có index mà vẫn quét cả bảng?",
  },
  {
    name: "DevOps",
    image: topicDevops,
    detail: "Docker, CI/CD và vận hành hệ thống.",
    question: "Làm sao để image nhẹ đi một nửa?",
  },
  {
    name: "Cloud",
    image: topicCloud,
    detail: "Triển khai, lưu trữ và mở rộng dịch vụ.",
    question: "Ảnh người dùng tải lên nên để ở đâu?",
  },
  {
    name: "AI",
    image: topicAi,
    detail: "Ứng dụng AI vào công việc lập trình hằng ngày.",
    question: "Giao việc gì cho AI thì yên tâm?",
  },
];

const steps = [
  {
    title: "Viết bản nháp",
    detail: "Soạn bài ngay trên trình duyệt, thêm ảnh bìa và gắn thẻ.",
  },
  {
    title: "Gửi duyệt",
    detail: "Quản trị viên đọc bài trước khi cho đăng.",
  },
  {
    title: "Đăng và trao đổi",
    detail: "Mọi người vào đọc, bày tỏ cảm xúc và bình luận.",
  },
];

const questions = [
  {
    title: "Không đăng nhập có đọc được không?",
    answer:
      "Bạn xem được danh sách bài nổi bật ở trang này. Để mở và đọc trọn một bài, bạn cần đăng nhập.",
  },
  {
    title: "Tôi dùng tài khoản Google được không?",
    answer:
      "Được. Ở trang đăng nhập, bạn chọn đăng nhập bằng Google là xong, không cần tạo mật khẩu mới.",
  },
  {
    title: "Viết xong thì bài có lên ngay không?",
    answer:
      "Chưa. Bài được chuyển tới quản trị viên, sau khi được duyệt mới hiện với mọi người.",
  },
  {
    title: "Đang viết dở mà đóng trình duyệt thì sao?",
    answer:
      "Trình soạn thảo tự lưu bản nháp trong lúc bạn viết. Dù vậy, hãy chờ thông báo đã lưu rồi hẵng đóng trang.",
  },
];

/* Bình luận minh họa trong phần tính năng, không phải dữ liệu thật */
const demoComments = [
  { name: "Minh", text: "Cột đó có bị ép kiểu trong WHERE không?" },
  { name: "Lan", text: "Có, mình so sánh text với số." },
  { name: "Minh", text: "Vậy sửa kiểu dữ liệu là index chạy lại." },
];

/* ---------- Hàm hỗ trợ ---------- */

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const postUrl = (post: PostResponse) => `/posts/${post.slug}-${post.id}`;

/** Bài viết kèm những gì đọc được từ phần nội dung HTML. */
interface HomePost extends PostResponse {
  cover?: string;
  excerpt: string;
  paragraphs: string[];
  headings: string[];
  minutes: number;
}

const cleanText = (node: Element) =>
  (node.textContent ?? "").replace(/\s+/g, " ").trim();

const shorten = (text: string, max: number) =>
  text.length <= max
    ? text
    : `${text.slice(0, text.lastIndexOf(" ", max)).replace(/[\s,.;:]+$/, "")}…`;

/** DOMParser không chạy script hay tải ảnh, và ở đây chỉ lấy ra chữ thuần. */
const readPost = (post: PostResponse): HomePost => {
  const { body } = new DOMParser().parseFromString(
    post.content ?? "",
    "text/html",
  );
  const paragraphs = [...body.querySelectorAll("p")]
    .map(cleanText)
    .filter((text) => text.length >= MIN_EXCERPT);
  const headings = [...body.querySelectorAll("h1, h2, h3, h4")]
    .map(cleanText)
    .filter(Boolean);
  const imageInside = body.querySelector("img")?.getAttribute("src") ?? "";
  const description = post.description?.trim() ?? "";
  const words = cleanText(body).split(" ").filter(Boolean).length;

  return {
    ...post,
    cover:
      post.coverImage ||
      (/^https?:\/\//.test(imageInside) ? imageInside : undefined),
    excerpt:
      description.length >= MIN_EXCERPT ? description : (paragraphs[0] ?? ""),
    paragraphs,
    headings,
    minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
  };
};

const mediaUrl = (path: string) =>
  /^https?:\/\//.test(path)
    ? path
    : `${import.meta.env.VITE_API_URL}/${path.replace(/^\/+/, "")}`;

const hasCategory = (post: PostResponse) =>
  Boolean(post.categoryName) && post.categoryName !== NO_CATEGORY;

interface Author {
  name: string;
  avatar?: string;
  postCount: number;
  viewCount: number;
  topPost: HomePost;
}

/** Gộp tác giả từ các bài đang được đọc nhiều, xếp theo tổng lượt xem. */
const topAuthors = (posts: HomePost[]): Author[] => {
  const authors = new Map<string, Author>();
  for (const post of posts) {
    if (!post.authorName) continue;
    const author = authors.get(post.authorName) ?? {
      name: post.authorName,
      avatar: post.authorAvatar,
      postCount: 0,
      viewCount: 0,
      topPost: post, // danh sách đã xếp theo lượt xem
    };
    author.postCount += 1;
    author.viewCount += post.viewCount;
    authors.set(post.authorName, author);
  }
  return [...authors.values()]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, MAX_AUTHORS);
};

/* ---------- Thành phần nhỏ ---------- */

function PhotoWall({ post }: { post?: HomePost }) {
  const [paused, setPaused] = useState(false);

  return (
    <div className={paused ? "ch-wall ch-wall-paused" : "ch-wall"}>
      {wallColumns.map((photos, column) => (
        <div className="ch-wall-column" key={column}>
          {/* Lặp lại danh sách một lần để ảnh trôi liền mạch */}
          {[...photos, ...photos].map((photo, index) => {
            const isCopy = index >= photos.length;
            return (
              <img
                key={index}
                src={photo.src}
                alt={isCopy ? "" : photo.alt}
                width={600}
                height={720}
                decoding="async"
              />
            );
          })}
        </div>
      ))}
      {post && (
        <Link to={postUrl(post)} className="ch-wall-post">
          <span>Đọc nhiều nhất</span>
          <strong>{post.name}</strong>
        </Link>
      )}
      <button
        type="button"
        className="ch-wall-toggle"
        aria-label={paused ? "Cho ảnh chạy tiếp" : "Dừng ảnh chuyển động"}
        onClick={() => setPaused((prev) => !prev)}
      >
        {paused ? <BsPlayFill /> : <BsPauseFill />}
      </button>
    </div>
  );
}

/** Bìa vẽ sẵn cho bài chưa có ảnh: các vạch dài ngắn theo từ trong tiêu đề. */
function DrawnCover({ title }: { title: string }) {
  const titleWords = title.split(/\s+/).filter(Boolean);
  // Lặp lại cho kín trang giấy khi tiêu đề ngắn; đổi độ dài để không đều tăm tắp
  const words = Array.from({ length: COVER_BARS }, (_, index) =>
    Math.min(
      (titleWords[index % titleWords.length]?.length ?? 4) + ((index * 5) % 7),
      14,
    ),
  );
  const tone =
    [...title].reduce((sum, char) => sum + (char.codePointAt(0) ?? 0), 0) %
    COVER_TONES;

  return (
    <div className={`ch-drawn ch-drawn-${tone}`} aria-hidden="true">
      <div>
        <b>{title.replace(/^\W+/, "").charAt(0).toUpperCase()}</b>
        <p>
          {words.map((length, index) => (
            <i key={index} style={{ width: `${length * 0.55 + 0.6}em` }} />
          ))}
        </p>
      </div>
    </div>
  );
}

function Cover({ src, label }: { src?: string | null; label: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="ch-cover">
      {src && !failed ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <DrawnCover title={label} />
      )}
    </div>
  );
}

function Avatar({ name, src }: { name: string; src?: string }) {
  const [failed, setFailed] = useState(false);
  // API có thể trả về chuỗi "No Avatar" nên chỉ nhận đường dẫn thật
  const isUrl = Boolean(src && /^(https?:\/\/|\/)/.test(src));

  return (
    <span className="ch-avatar" aria-hidden="true">
      {src && isUrl && !failed ? (
        <img
          src={mediaUrl(src)}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        name.trim().split(/\s+/).at(-1)?.charAt(0).toUpperCase()
      )}
    </span>
  );
}

function AuthorList({ authors }: { authors: Author[] }) {
  return (
    <div className="ch-authors">
      <h3 id="ch-authors">Người viết đang được đọc nhiều</h3>
      <ul aria-labelledby="ch-authors">
        {authors.map((author) => (
          <li key={author.name}>
            <Avatar name={author.name} src={author.avatar} />
            <div>
              <strong>{author.name}</strong>
              <span>
                {author.postCount} bài nổi bật,{" "}
                {author.viewCount.toLocaleString("vi-VN")} lượt xem
              </span>
              <Link to={postUrl(author.topPost)}>{author.topPost.name}</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Preview({ post }: { post: HomePost }) {
  return (
    <section className="ch-section ch-tint" aria-labelledby="ch-preview">
      <Container>
        <div className="ch-heading">
          <h2 id="ch-preview">Đọc thử một đoạn</h2>
          <p>Mở đầu của bài đang được đọc nhiều. Hợp ý thì đọc tiếp nhé.</p>
        </div>
        <div className="ch-preview">
          <article className="ch-paper">
            <h3>{post.name}</h3>
            <div className="ch-paper-text">
              {post.paragraphs.slice(0, 3).map((text, index) => (
                <p key={index}>{shorten(text, 420)}</p>
              ))}
            </div>
            <Link to={postUrl(post)} className="ch-btn ch-btn-dark">
              Đọc tiếp
            </Link>
          </article>
          <aside>
            <div className="ch-post-meta">
              {post.authorName && (
                <Avatar name={post.authorName} src={post.authorAvatar} />
              )}
              <div>
                {post.authorName && <strong>{post.authorName}</strong>}
                <p>{post.minutes} phút để đọc trọn bài</p>
              </div>
            </div>
            <h3>Trong bài này</h3>
            <ul>
              {post.headings.slice(0, 6).map((heading, index) => (
                <li key={index}>{heading}</li>
              ))}
            </ul>
          </aside>
        </div>
      </Container>
    </section>
  );
}

function PostCard({ post, lead }: { post: HomePost; lead?: boolean }) {
  return (
    <article className={lead ? "ch-post ch-post-lead" : "ch-post"}>
      <Cover src={post.cover} label={post.name} />
      <div className="ch-post-body">
        {hasCategory(post) && (
          <p className="ch-post-category">{post.categoryName}</p>
        )}
        <h3>
          <Link to={postUrl(post)} className="stretched-link">
            {post.name}
          </Link>
        </h3>
        {lead && post.excerpt && (
          <p className="ch-post-desc">{shorten(post.excerpt, 260)}</p>
        )}
        <div className="ch-post-meta">
          {post.authorName && (
            <Avatar name={post.authorName} src={post.authorAvatar} />
          )}
          <div>
            {post.authorName && <strong>{post.authorName}</strong>}
            <p>
              <time dateTime={post.dateCreated}>
                {dateFormatter.format(new Date(post.dateCreated))}
              </time>
              <span>{post.minutes} phút đọc</span>
              <span>{post.viewCount.toLocaleString("vi-VN")} lượt xem</span>
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

function PopularPosts({ posts }: { posts: HomePost[] }) {
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const categories = [
    ...new Set(posts.filter(hasCategory).map((post) => post.categoryName)),
  ];
  const visible = posts
    .filter(
      (post) => category === ALL_CATEGORIES || post.categoryName === category,
    )
    .slice(0, VISIBLE_POSTS);
  const [lead, ...others] = visible;

  return (
    <>
      {categories.length > 1 && (
        <div className="ch-filter" role="group" aria-label="Lọc theo danh mục">
          {[ALL_CATEGORIES, ...categories].map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={name === category}
              onClick={() => setCategory(name)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div className="ch-posts">
        <PostCard post={lead} lead key={lead.id} />
        {others.length > 0 && (
          <div className="ch-post-list">
            {others.map((post) => (
              <PostCard post={post} key={post.id} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function PostsPlaceholder() {
  return (
    <div role="status">
      <span className="visually-hidden">Đang tải bài viết</span>
      <div className="ch-posts" aria-hidden="true">
        <div>
          <div className="ch-skeleton ch-skeleton-cover" />
          <div className="ch-skeleton ch-skeleton-title" />
          <div className="ch-skeleton ch-skeleton-text" />
        </div>
        <div className="ch-post-list">
          {[1, 2, 3, 4, 5].map((item) => (
            <div className="ch-post" key={item}>
              <div className="ch-skeleton ch-skeleton-cover" />
              <div className="ch-skeleton ch-skeleton-text" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SeriesList({ series }: { series: SeriesResponse[] }) {
  return (
    <section className="ch-section" aria-labelledby="ch-series">
      <Container>
        <div className="ch-heading">
          <h2 id="ch-series">Đọc theo loạt bài</h2>
          <p>Những bài cùng một chủ đề, gom lại để đọc lần lượt từ đầu.</p>
        </div>
        <div className="ch-series">
          {series.map((item) => (
            <article key={item.id}>
              <Cover
                src={item.thumbnail && mediaUrl(item.thumbnail)}
                label={item.name}
              />
              <div>
                <h3>{item.name}</h3>
                {item.description && <p>{item.description}</p>}
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Features() {
  return (
    <div className="ch-bento">
      <article className="ch-bento-wide">
        <div className="ch-editor" aria-hidden="true">
          <div className="ch-editor-bar">
            <BsTypeBold />
            <BsTypeItalic />
            <BsTypeUnderline />
            <BsTextCenter />
            <BsLink45Deg />
            <BsImage />
          </div>
          <strong>Có index mà vẫn quét cả bảng?</strong>
          <p>
            Trang danh sách mất 8 giây để mở. Mình chạy <code>EXPLAIN</code> và
            thấy <mark>index không hề được dùng</mark>, vì
          </p>
          <span className="ch-saved">
            <BsCheck2 /> Đã lưu nháp
          </span>
        </div>
        <h3>Viết thoải mái, nháp tự lưu</h3>
        <p>
          Định dạng chữ, chèn ảnh và liên kết ngay trong trình soạn thảo. Bản
          nháp được lưu trong lúc bạn viết.
        </p>
      </article>
      <article className="ch-bento-wide">
        <div className="ch-thread" aria-hidden="true">
          {demoComments.map((comment) => (
            <div key={comment.text}>
              <Avatar name={comment.name} />
              <p>
                <strong>{comment.name}</strong>
                {comment.text}
              </p>
            </div>
          ))}
        </div>
        <h3>Bình luận hiện ngay</h3>
        <p>
          Bình luận mới xuất hiện mà không cần tải lại trang. Trả lời được xếp
          theo nhánh nên dễ theo dõi.
        </p>
      </article>
      <article>
        <div className="ch-demo" aria-hidden="true">
          <span className="ch-demo-avatar" />
          <span className="ch-demo-bar" />
          <span className="ch-demo-follow">
            <BsPersonPlus /> Theo dõi
          </span>
        </div>
        <h3>Theo dõi tác giả</h3>
        <p>Gặp người viết hợp ý, bạn bấm theo dõi ngay trong bài.</p>
      </article>
      <article>
        <div className="ch-demo ch-demo-reactions" aria-hidden="true">
          <BsHandThumbsUp />
          <BsHeartFill />
          <BsLightbulb />
          <BsEmojiSmile />
        </div>
        <h3>Bày tỏ cảm xúc</h3>
        <p>Thấy bài hữu ích nhưng chưa biết nói gì? Thả một cảm xúc là đủ.</p>
      </article>
      <article>
        <div className="ch-demo ch-demo-review" aria-hidden="true">
          <span>Nháp</span>
          <i />
          <span>Chờ duyệt</span>
          <i />
          <span>Đã đăng</span>
        </div>
        <h3>Có người đọc trước</h3>
        <p>Bài được quản trị viên duyệt trước khi hiện với mọi người.</p>
      </article>
    </div>
  );
}

/* ---------- Trang chủ ---------- */

export default function ContentHub() {
  const user = useSelector((state: RootState) => state.auth.user);
  const [posts, setPosts] = useState<HomePost[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  const [series, setSeries] = useState<SeriesResponse[]>([]);
  const [tags, setTags] = useState<TagResponse[]>([]);
  const layout = useLocalStore(homeStore);
  const [customizing, setCustomizing] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    let active = true;

    postApi
      .getPostByViewCount()
      .then((res) => {
        if (!active) return;
        setPosts(res.data.map(readPost));
        setStatus("ready");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Load popular posts failed:", error);
        setStatus("error");
      });

    // Phần phụ: nếu lỗi hoặc chưa có dữ liệu thì chỉ ẩn đi, không báo lỗi.
    seriesApi
      .getPaging({ filter: "active", pageNumber: 1, pageSize: 3 })
      .then((res) => active && setSeries(res.data.results ?? []))
      .catch((error) => console.error("Load series failed:", error));

    tagApi
      .getPaging({ pageNumber: 1, pageSize: 16 })
      .then((res) => active && setTags(res.data.results ?? []))
      .catch((error) => console.error("Load tags failed:", error));

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt((prev) => prev + 1);
  };

  const authors = topAuthors(posts);
  const preview = posts.find(
    (post) => post.paragraphs.length > 1 && post.headings.length > 1,
  );
  const writeLink = user ? "/new" : "/register";
  const writeLabel = user ? "Viết bài mới" : "Tạo tài khoản";

  const blocks: Record<HomeBlockKey, ReactNode> = {
    popular: (
      <section className="ch-section" aria-labelledby="ch-popular">
        <Container>
          <div className="ch-heading ch-heading-split">
            <h2 id="ch-popular">Được đọc nhiều</h2>
            <Link to="/posts" className="ch-more">
              Xem tất cả bài viết <BsArrowRight aria-hidden="true" />
            </Link>
          </div>

          {status === "loading" && <PostsPlaceholder />}

          {status === "error" && (
            <div className="ch-notice" role="alert">
              <p>
                Chưa tải được bài viết. Bạn kiểm tra kết nối rồi thử lại nhé.
              </p>
              <button
                type="button"
                className="ch-btn ch-btn-dark"
                onClick={retry}
              >
                Thử lại
              </button>
            </div>
          )}

          {status === "ready" && posts.length === 0 && (
            <div className="ch-notice">
              <p>Chưa có bài viết nào được đăng. Bạn viết bài đầu tiên nhé?</p>
              <Link to={writeLink} className="ch-btn ch-btn-dark">
                {writeLabel}
              </Link>
            </div>
          )}

          {status === "ready" && posts.length > 0 && (
            <>
              <PopularPosts posts={posts} />
              {authors.length > 1 && <AuthorList authors={authors} />}
            </>
          )}
        </Container>
      </section>
    ),
    preview: preview && <Preview post={preview} />,
    series: series.length > 0 && <SeriesList series={series} />,
    topics: (
      <section className="ch-section ch-tint" aria-labelledby="ch-topics">
        <Container>
          <div className="ch-heading">
            <h2 id="ch-topics">Mọi người viết về gì?</h2>
            <p>
              Chủ yếu là chuyện làm phần mềm, thường bắt đầu từ một câu hỏi rất
              cụ thể.
            </p>
          </div>
          <div className="ch-topics">
            {topics.map((topic) => (
              <article key={topic.name}>
                <img src={topic.image} alt="" loading="lazy" decoding="async" />
                <div>
                  <h3>{topic.name}</h3>
                  <p>{topic.detail}</p>
                  <p className="ch-topic-question">{topic.question}</p>
                </div>
              </article>
            ))}
          </div>
          {tags.length > 0 && (
            <div className="ch-tags">
              <h3 id="ch-tags">Các thẻ đang dùng</h3>
              <ul aria-labelledby="ch-tags">
                {tags.map((tag) => (
                  <li key={tag.id}>#{tag.name}</li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </section>
    ),
    features: (
      <section className="ch-section ch-dark" aria-labelledby="ch-features">
        <Container>
          <div className="ch-heading">
            <h2 id="ch-features">Viết dễ, trao đổi cũng dễ</h2>
            <p>Những thứ bạn dùng được ngay sau khi có tài khoản.</p>
          </div>
          <Features />
        </Container>
      </section>
    ),
    faq: (
      <section className="ch-section" aria-labelledby="ch-faq">
        <Container>
          <Row className="gx-4 gx-xl-5 gy-4">
            <Col lg={4}>
              <div className="ch-heading ch-heading-sticky">
                <h2 id="ch-faq">Câu hỏi thường gặp</h2>
                <p>Vài điều nên biết trước khi bắt đầu.</p>
              </div>
            </Col>
            <Col lg={8}>
              <Accordion flush defaultActiveKey="0" className="ch-faq">
                {questions.map((question, index) => (
                  <Accordion.Item eventKey={String(index)} key={question.title}>
                    <Accordion.Header as="h3">
                      {question.title}
                    </Accordion.Header>
                    <Accordion.Body>{question.answer}</Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </Col>
          </Row>

          <div className="ch-cta">
            <div className="ch-cta-body">
              <h2>Bạn cũng có chuyện để kể?</h2>
              <ol>
                {steps.map((step) => (
                  <li key={step.title}>
                    <h3>{step.title}</h3>
                    <p>{step.detail}</p>
                  </li>
                ))}
              </ol>
              <Link to={writeLink} className="ch-btn ch-btn-light">
                {user ? "Bắt đầu viết" : "Tạo tài khoản để viết"}
              </Link>
            </div>
            <img
              src={writeImage}
              alt=""
              width={900}
              height={1000}
              loading="lazy"
              decoding="async"
            />
          </div>
        </Container>
      </section>
    ),
  };

  return (
    <div className="ch-home" lang="vi">
      <div className="ch-progress" aria-hidden="true" />
      {user && <WelcomeGuide />}
      <section className="ch-hero">
        <Container>
          <div className="ch-hero-body">
            <h1>
              Chuyện&nbsp;nghề, viết bởi <mark>người làm nghề</mark>
            </h1>
            <p className="ch-hero-text">
              Content Hub là nơi anh em lập trình ghi lại những gì mình học
              được: một lỗi khó, một cách làm hay, hay vài kinh nghiệm sau mỗi
              dự án.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Link to="/posts" className="ch-btn ch-btn-primary">
                Đọc bài viết
              </Link>
              <Link to={writeLink} className="ch-btn ch-btn-ghost">
                {writeLabel}
              </Link>
            </div>
            {!user && (
              <p className="ch-hero-note">
                Đã có tài khoản? <Link to="/login">Đăng nhập</Link> để đọc toàn
                bộ bài viết.
              </p>
            )}
            {user && (
              <button
                type="button"
                className="ch-customize"
                onClick={() => setCustomizing(true)}
              >
                <BsSliders aria-hidden="true" /> Sắp xếp trang chủ
              </button>
            )}
          </div>
        </Container>
        <PhotoWall post={posts[0]} />
      </section>

      {layout
        .filter(({ visible }) => visible)
        .map(({ key, compact }) =>
          compact ? (
            <div key={key} className="is-compact">
              {blocks[key]}
            </div>
          ) : (
            <Fragment key={key}>{blocks[key]}</Fragment>
          ),
        )}
      {customizing && (
        <HomeBlocksDialog onClose={() => setCustomizing(false)} />
      )}
    </div>
  );
}
