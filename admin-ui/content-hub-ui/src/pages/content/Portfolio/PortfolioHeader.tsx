import {
  BsEnvelope,
  BsEye,
  BsGeoAlt,
  BsGithub,
  BsGlobe,
  BsLinkedin,
  BsTelephone,
} from "react-icons/bs";
import {
  DEFAULT_AVATAR,
  showDefaultAvatar,
} from "../PostForUserUI/defaultAvatar";
import { totalExperience, type PortfolioForm } from "./portfolioForm";

interface Props {
  form: PortfolioForm;
  avatar: string | null;
  mainCv?: string;
  onPreview: () => void;
}

/** Đầu trang: hiện ngay những gì đang gõ trên form. */
export default function PortfolioHeader({
  form,
  avatar,
  mainCv,
  onPreview,
}: Props) {
  const contacts = [
    { icon: BsGeoAlt, value: form.location },
    { icon: BsEnvelope, value: form.email },
    { icon: BsTelephone, value: form.phone },
  ].filter((item) => item.value.trim());
  const links = [
    { icon: BsGlobe, label: "Website", url: form.website },
    { icon: BsGithub, label: "GitHub", url: form.githubUrl },
    { icon: BsLinkedin, label: "LinkedIn", url: form.linkedinUrl },
  ].filter((item) => /^https?:\/\/./.test(item.url));

  const facts = [
    { label: "Experience", value: totalExperience(form.experiences) },
    { label: "Projects", value: form.projects.length },
    { label: "Skills", value: form.skills.length },
    { label: "Main CV", value: mainCv },
  ];

  return (
    <header className="pf-header">
      <div className="container">
        <img
          src={avatar || DEFAULT_AVATAR}
          alt=""
          width={112}
          height={112}
          onError={showDefaultAvatar}
        />
        <div className="pf-identity">
          <h1>{form.fullName || "Your name"}</h1>
          <p>{form.headline || "Add a headline to say what you do"}</p>
          {(form.openToWork || contacts.length > 0) && (
            <ul>
              {form.openToWork && <li className="pf-open">Open to work</li>}
              {contacts.map(({ icon: Icon, value }) => (
                <li key={value}>
                  <Icon aria-hidden="true" />
                  {value}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="pf-header-actions">
          {links.map(({ icon: Icon, label, url }) => (
            <a
              key={label}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title={label}
              aria-label={`${label} (opens in a new tab)`}
            >
              <Icon aria-hidden="true" />
            </a>
          ))}
          <button type="button" className="btn btn-light" onClick={onPreview}>
            <BsEye aria-hidden="true" />
            Preview
          </button>
        </div>
        <dl className="pf-facts">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd className={value ? undefined : "is-empty"}>
                {value || "Not added"}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}
