import { useCallback, useEffect, useState } from "react";
import {
  postActivityLogApi,
  type PostActivityLogResponse,
} from "../../api/content/postActivityLog.api";
import PostActivityLogTable from "../../pages/content/PostActivityLogs/PostActivityLogTable";
interface Props {
  postId: string;
}
export default function PostActivityLogManagement({ postId }: Props) {
  const [postActivityLog, setPostActivityLog] = useState<
    PostActivityLogResponse[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const loadPostActivityLog = useCallback(async () => {
    try {
      setLoading(true);
      const res = await postActivityLogApi.getPostActivityLog(postId);
      const data = res.data;
      setPostActivityLog(data);
      setLoadFailed(false);
    } catch (error) {
      console.error("Load activity log failed:", error);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [postId]);
  useEffect(() => {
    loadPostActivityLog();
  }, [loadPostActivityLog]);

  return (
    <PostActivityLogTable
      postActivityLog={postActivityLog}
      loading={loading}
      error={
        loadFailed
          ? {
              text: "Could not load the history",
              onRetry: loadPostActivityLog,
            }
          : null
      }
    />
  );
}
