import { useEffect } from "react";
import { Box, Link, Typography } from "@mui/material";
import PageFrame from "../components/common/PageFrame";
import articleSx from "../components/Learn/articleSx";
import { CHAPTERS } from "../components/Learn/chapters";
import { PAGE_META } from "../const/Seo";
import usePageMeta from "../hooks/usePageMeta";

/** 오송이 모델로 배우는 신경망 자료 */
const Learn = () => {
  usePageMeta(PAGE_META.learn);

  /** 본문을 나중에 받아 오므로, 장 주소로 바로 들어오면 브라우저가 그 자리를 찾지 못한다 */
  useEffect(function openLinkedChapter() {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <PageFrame>
      <Box component="article" sx={articleSx}>
        <Typography component="h1" sx={{ fontSize: { xs: "1.5rem", md: "2rem" }, fontWeight: 700 }}>프론트엔드 개발자를 위한 신경망</Typography>
        <p>시세 해석에 들어간 모델을 밑바닥부터 이해하는 자료입니다. 곱셈과 덧셈, 자바스크립트만 알면 됩니다. 따로 적은 곳을 빼면 숫자는 모두 실제 공판 자료입니다.</p>
        <nav aria-label="차례">
          <ol>
            {CHAPTERS.map(({ id, title }) => (
              <li key={id}><Link href={`#${id}`}>{title}</Link></li>
            ))}
          </ol>
        </nav>
        {CHAPTERS.map(({ id, Body }) => (
          <section key={id} id={id}><Body /></section>
        ))}
      </Box>
    </PageFrame>
  );
};

export default Learn;
