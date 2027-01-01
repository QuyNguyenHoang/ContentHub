import { useMemo } from "react";
import { portfolioApi } from "../../api/content/portfolio.api";
import useLoad from "../../components/common/useLoad";
import { useLocalStore } from "../../services/localStore";
import { detailStore, findLost, joinProjects } from "./projectStore";

const load = async () => (await portfolioApi.get()).data.projects;

export default function useProjects() {
  const { data, state, reload } = useLoad(load);
  const details = useLocalStore(detailStore);
  return {
    state,
    reload,
    ...useMemo(
      () => ({
        projects: joinProjects(data ?? [], details),
        lost: findLost(data ?? [], details),
      }),
      [data, details],
    ),
  };
}
