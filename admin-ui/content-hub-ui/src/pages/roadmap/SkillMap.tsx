import { Link } from "react-router-dom";
import { getHubItem, LEVELS, SKILL_MAP } from "../../config/soon";

/** Bấm một mã để mở chi tiết. */
export default function SkillMap() {
  return (
    <section
      className="ad-card ar-scroll"
      tabIndex={0}
      aria-label="Bản đồ kỹ năng"
    >
      <table className="ar-map">
        <caption>
          <span>
            Muốn lên mức cao, làm lần lượt từ trái sang phải. Mức chỉ tính khi
            chức năng đã chạy thật, có kiểm chứng và bạn tự giải thích được.
          </span>
        </caption>
        <thead>
          <tr>
            <th scope="col">Kỹ năng</th>
            {Object.entries(LEVELS).map(([level, { name }]) => (
              <th key={level} scope="col">
                Mức {level}
                <small>{name}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SKILL_MAP.map(({ key, name, levels }) => (
            <tr key={key}>
              <th scope="row">{name}</th>
              {levels.map((codes: readonly string[], index) => (
                <td key={index}>
                  {codes.length === 0 ? (
                    <span className="ad-sr">Không có</span>
                  ) : (
                    codes.map((code) => (
                      <Link
                        key={code}
                        to={`/admin/roadmap/${code}`}
                        title={getHubItem(code)?.name}
                        aria-label={`${code} ${getHubItem(code)?.name ?? ""}`}
                      >
                        {code}
                      </Link>
                    ))
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
