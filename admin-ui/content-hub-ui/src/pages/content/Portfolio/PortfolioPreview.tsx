import {
  BsEnvelope,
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
import {
  formatDuration,
  formatPeriod,
  SKILL_LEVELS,
  splitTags,
  type PortfolioForm,
} from "./portfolioForm";
import "./PortfolioPreview.css";

const shortUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Chỉ tạo liên kết cho địa chỉ web, form có thể đang chứa giá trị chưa hợp lệ. */
function WebLink({ url }: { url: string }) {
  return /^https?:\/\//.test(url) ? (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {shortUrl(url)}
    </a>
  ) : (
    <>{url}</>
  );
}

interface Props {
  form: PortfolioForm;
  avatar: string | null;
}

/** Hồ sơ trình bày như một trang CV, lấy đúng những gì đang có trên form. */
export default function PortfolioPreview({ form, avatar }: Props) {
  const contacts = [
    { icon: BsEnvelope, value: form.email },
    { icon: BsTelephone, value: form.phone },
    { icon: BsGeoAlt, value: form.location },
    { icon: BsGlobe, value: form.website, link: true },
    { icon: BsGithub, value: form.githubUrl, link: true },
    { icon: BsLinkedin, value: form.linkedinUrl, link: true },
  ].filter((item) => item.value.trim());
  const hasMain =
    form.summary.trim() || form.experiences.length || form.projects.length;
  const hasSide =
    contacts.length || form.skills.length || form.educations.length;

  return (
    <article className="pf-preview">
      <header>
        <img
          src={avatar || DEFAULT_AVATAR}
          alt=""
          width={88}
          height={88}
          onError={showDefaultAvatar}
        />
        <div>
          <h3>{form.fullName || "Your name"}</h3>
          {form.headline && <p>{form.headline}</p>}
          {form.openToWork && <span className="pf-open">Open to work</span>}
        </div>
      </header>

      {!hasMain && !hasSide && (
        <p className="pf-preview-empty">
          Nothing to show yet. Fill in your profile and it will appear here.
        </p>
      )}

      <div className="pf-preview-columns">
        {hasSide ? (
          <div className="pf-preview-side">
            {contacts.length > 0 && (
              <section>
                <h4>Contact</h4>
                <ul className="pf-preview-contacts">
                  {contacts.map(({ icon: Icon, value, link }) => (
                    <li key={value}>
                      <Icon aria-hidden="true" />
                      <span>{link ? <WebLink url={value} /> : value}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {form.skills.length > 0 && (
              <section>
                <h4>Skills</h4>
                <ul className="pf-preview-skills">
                  {form.skills.map((skill) => (
                    <li key={skill.name}>
                      <strong>{skill.name}</strong>
                      <span>{skill.level}</span>
                      <span
                        className="pf-level"
                        data-level={SKILL_LEVELS.indexOf(skill.level) + 1}
                        aria-hidden="true"
                      />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {form.educations.length > 0 && (
              <section>
                <h4>Education</h4>
                {form.educations.map((item) => (
                  <div key={item.key}>
                    <h5>{item.school}</h5>
                    {item.degree && <p>{item.degree}</p>}
                    <small>
                      {formatPeriod(item.startMonth, item.endMonth)}
                    </small>
                    <p className="pf-preview-text">{item.description}</p>
                  </div>
                ))}
              </section>
            )}
          </div>
        ) : null}

        {hasMain ? (
          <div className="pf-preview-main">
            {form.summary.trim() && (
              <section>
                <h4>About</h4>
                <p className="pf-preview-text">{form.summary}</p>
              </section>
            )}

            {form.experiences.length > 0 && (
              <section className="pf-preview-timeline">
                <h4>Experience</h4>
                {form.experiences.map((item) => (
                  <div key={item.key}>
                    <div className="pf-preview-row">
                      <h5>{item.position}</h5>
                      <small>
                        {formatPeriod(item.startMonth, item.endMonth)}
                      </small>
                    </div>
                    <p>
                      {[
                        item.company,
                        formatDuration(item.startMonth, item.endMonth),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <p className="pf-preview-text">{item.description}</p>
                  </div>
                ))}
              </section>
            )}

            {form.projects.length > 0 && (
              <section>
                <h4>Projects</h4>
                {form.projects.map((item) => (
                  <div key={item.key}>
                    <div className="pf-preview-row">
                      <h5>{item.name}</h5>
                      {item.url && (
                        <small>
                          <WebLink url={item.url} />
                        </small>
                      )}
                    </div>
                    {item.role && <p>{item.role}</p>}
                    <p className="pf-preview-text">{item.description}</p>
                    {item.technologies.trim() && (
                      <ul className="pf-tags">
                        {splitTags(item.technologies).map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </section>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}
