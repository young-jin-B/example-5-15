# 학과 방명록 서비스 (Dept Guestbook)

Next.js와 Supabase를 이용한 대학교 학과별 방명록 서비스입니다.

## 시작하기

1. **의존성 설치**
   ```bash
   npm install
   ```

2. **Supabase 설정**
   - [Supabase](https://supabase.com/)에서 새 프로젝트를 생성합니다.
   - `schema.sql`의 내용을 SQL Editor에 복사하여 실행합니다.
   - `.env.local.example` 파일을 `.env.local`로 이름을 변경하고, 프로젝트의 URL과 Anon Key를 입력합니다.

3. **로컬 개발 서버 실행**
   ```bash
   npm run dev
   ```

## 주요 기능
- 학과별 방명록 조회 및 작성
- 익명 작성 기능
- 공감 및 댓글 기능
- 반응형 웹 디자인 (Vanilla CSS)
