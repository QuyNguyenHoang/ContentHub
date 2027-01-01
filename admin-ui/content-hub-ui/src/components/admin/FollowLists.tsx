import { useCallback, useEffect, useState } from "react";
import followApi from "../../api/content/follow.api";
import { userApi, type UserDto } from "../../api/system/user.api";
import Avatar from "./Avatar";
import Button from "./Button";
import ErrorState from "./ErrorState";
import SkeletonRows from "./SkeletonRows";

const STEP = 8;
const TABS = [
  { key: "followers", label: "Followers", empty: "No followers yet." },
  { key: "following", label: "Following", empty: "Not following anyone yet." },
] as const;

type Tab = (typeof TABS)[number]["key"];

/** Máy chủ chỉ trả mã người dùng, nên tên và ảnh được lấy thêm theo từng nhóm nhỏ. */
export default function FollowLists({ userId }: { userId: string }) {
  const [tab, setTab] = useState<Tab>("followers");
  const [ids, setIds] = useState<Record<Tab, string[]> | null>(null);
  const [people, setPeople] = useState<Record<string, UserDto | null>>({});
  const [limit, setLimit] = useState(STEP);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    () =>
      Promise.all([
        followApi.getFollowers(userId),
        followApi.getFollowing(userId),
      ]).then(
        ([followers, following]) => {
          setIds({ followers: followers.data, following: following.data });
          setFailed(false);
        },
        () => setFailed(true),
      ),
    [userId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const shown = (ids?.[tab] ?? []).slice(0, limit);
  const missing = shown.filter((id) => !(id in people)).join();

  useEffect(() => {
    if (!missing) return;
    let active = true;
    void Promise.all(
      missing.split(",").map((id) =>
        userApi.getById(id).then(
          (res) => [id, res.data] as const,
          () => [id, null] as const,
        ),
      ),
    ).then((found) => {
      if (active)
        setPeople((current) => ({ ...current, ...Object.fromEntries(found) }));
    });
    return () => {
      active = false;
    };
  }, [missing]);

  if (failed)
    return <ErrorState text="Could not load followers" onRetry={load} />;
  if (!ids) return <SkeletonRows count={2} />;

  return (
    <div>
      <div className="ad-tabs" role="tablist" aria-label="Followers">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => {
              setTab(key);
              setLimit(STEP);
            }}
          >
            {label} ({ids[key].length})
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {shown.length === 0 && (
          <p className="ad-count" style={{ paddingBlock: "1rem" }}>
            {TABS.find(({ key }) => key === tab)?.empty}
          </p>
        )}
        {shown.length > 0 && (
          <ul className="ad-people">
            {shown.map((id) => {
              const person = people[id];
              const name =
                person?.fullName?.trim() ||
                person?.userName ||
                (person === null ? "Unknown user" : "Loading...");
              return (
                <li key={id} className="ad-person">
                  <Avatar name={name} src={person?.avatar} />
                  <div>
                    {name}
                    {person && <small>@{person.userName}</small>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {ids[tab].length > limit && (
          <Button onClick={() => setLimit((current) => current + STEP)}>
            Show more
          </Button>
        )}
      </div>
    </div>
  );
}
