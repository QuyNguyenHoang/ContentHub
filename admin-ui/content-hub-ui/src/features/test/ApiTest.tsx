import { useEffect, useState } from "react";
import { BsCheckCircleFill } from "react-icons/bs";
import { pingApi, type PingResponse } from "../../api/test.api";
import ErrorState from "../../components/admin/ErrorState";
import PageHeader from "../../components/admin/PageHeader";
import SkeletonRows from "../../components/admin/SkeletonRows";
import SoonShelf from "../../components/ui/SoonShelf";

const ApiTest = () => {
  const [data, setData] = useState<PingResponse | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const ping = () =>
    pingApi()
      .then(setData)
      .catch((reason) => {
        console.error(reason);
        setError(true);
      })
      .finally(() => setLoading(false));

  useEffect(() => {
    void ping();
  }, []);

  const retry = () => {
    setLoading(true);
    setError(false);
    void ping();
  };

  return (
    <div className="ad-page">
      <PageHeader
        title="API status"
        description={
          <>
            Server address: <code>{import.meta.env.VITE_API_URL}</code>
          </>
        }
      />
      <section className="ad-card" aria-live="polite">
        {loading ? (
          <SkeletonRows count={2} />
        ) : error ? (
          <ErrorState text="Could not reach the server" onRetry={retry} />
        ) : (
          <div className="ad-state">
            <BsCheckCircleFill
              aria-hidden
              style={{ color: "var(--ad-success)" }}
            />
            <strong>{data?.message}</strong>
            <p>Server time: {data?.time}</p>
          </div>
        )}
      </section>
      <SoonShelf place="admin-test" />
    </div>
  );
};

export default ApiTest;
