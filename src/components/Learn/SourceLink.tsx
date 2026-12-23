import { Link } from "@mui/material";
import { GITHUB_REPO_URL } from "../../const/Site";

/** 저장소의 실제 코드로 가는 링크 */
const SourceLink = ({ path }: { path: string }) => (
  <Link href={`${GITHUB_REPO_URL}/blob/main/${path}`} target="_blank" rel="noopener noreferrer">
    <code>{path.split("/").at(-1)}</code>
  </Link>
);

export default SourceLink;
