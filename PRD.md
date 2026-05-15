# 학과 방명록 서비스 PRD (개발자용)

---

## 1. 5W1H 표

| 항목 | 내용 |
|------|------|
| Who (누가) | 국내 대학생 (학부/대학원), 동일 학과 구성원(학생·졸업생·조교 등) |
| What (무엇을) | 학과별로 운영되는 온라인 방명록/게시판 서비스. 학과 구성원이 학과에 대한 한마디, 질문, 정보 공유, 추억 등을 남기고 소통하는 공간. |
| Why (왜) | 학과 단위의 커뮤니티는 오프라인/카톡방에 치우쳐 있고, 세대/학번이 달라지면 단절됨. 학과 구성원이 학번/세대를 넘어서 느슨하게 연결되고, 기록이 축적되는 “공식에 가까운” 공간 제공. |
| When (언제) | 상시 사용. 특히 입학/수강신청/시험기간/졸업 시즌에 사용량 증가 예상. 초기에는 웹 베타 오픈 후 피드백 반영. |
| Where (어디서) | 모바일·PC 웹(반응형). Next.js 기반 SPA/MPA, Vercel에 배포. |
| How (어떻게) | Next.js + Supabase(Postgres + Auth) 기반. 학과 단위 URL 제공, 대학 이메일/간편 로그인으로 가입, 학과 선택/인증 후 방명록 열람·작성. GitHub로 형상 관리, Vercel로 CI/CD. |

---

## 2. 기능 상세 정의

### 2.1. 주요 유스케이스

1. 사용자가 학과를 선택하고 방명록을 읽는다.
2. 사용자가 학과 방명록에 글을 남긴다(닉네임 또는 익명).
3. 다른 사용자가 글에 댓글·공감을 남긴다.
4. 학과 관리자(임의 지정)가 부적절한 글을 숨김/삭제한다.
5. 사용자는 자신이 남긴 글/댓글을 관리한다.

---

### 2.2. 도메인 및 데이터 모델 (Supabase 기준)

#### 2.2.1. 테이블 구조(초안)

1. `users`
   - `id` (uuid, PK)
   - `email` (text, unique, nullable = false)
   - `display_name` (text) — 기본 닉네임
   - `created_at` (timestamptz, default now())
   - `updated_at` (timestamptz)
   - `last_login_at` (timestamptz)
   - `role` (enum: `user`, `admin`, `super_admin`) — 서비스 전역 권한

2. `departments`
   - `id` (uuid, PK)
   - `name` (text) — 학과 명칭 (예: 컴퓨터공학과)
   - `university_name` (text) — 학교 이름
   - `slug` (text, unique) — URL용 식별자 (예: `snu-cse`)
   - `description` (text) — 학과 소개/한줄 설명
   - `created_at` (timestamptz)
   - `is_active` (boolean, default true)

3. `department_members`
   - `id` (uuid, PK)
   - `user_id` (uuid, FK → users.id)
   - `department_id` (uuid, FK → departments.id)
   - `status` (enum: `pending`, `verified`, `rejected`) — 학과 구성원 인증 상태
   - `role` (enum: `member`, `dept_admin`) — 학과 단위 권한
   - `joined_at` (timestamptz)
   - Unique constraint: (`user_id`, `department_id`)

4. `posts`
   - `id` (uuid, PK)
   - `department_id` (uuid, FK → departments.id, index)
   - `author_id` (uuid, FK → users.id)
   - `author_display_name` (text) — 글 작성 시점의 닉네임(익명일 경우 `null` 또는 `익명`)
   - `is_anonymous` (boolean, default false)
   - `title` (text, nullable) — 선택 사항
   - `content` (text, not null)
   - `created_at` (timestamptz, default now())
   - `updated_at` (timestamptz)
   - `is_deleted` (boolean, default false)
   - `is_hidden` (boolean, default false) — 신고/관리자 조치로 숨김
   - Index: (`department_id`, `created_at desc`)

5. `comments`
   - `id` (uuid, PK)
   - `post_id` (uuid, FK → posts.id, index)
   - `author_id` (uuid, FK → users.id)
   - `author_display_name` (text)
   - `is_anonymous` (boolean, default false)
   - `content` (text, not null)
   - `created_at` (timestamptz)
   - `updated_at` (timestamptz)
   - `is_deleted` (boolean, default false)
   - `is_hidden` (boolean, default false)

6. `post_reactions`
   - `id` (uuid, PK)
   - `post_id` (uuid, FK → posts.id, index)
   - `user_id` (uuid, FK → users.id)
   - `type` (enum: `like`) — v1은 공감 하나만
   - `created_at` (timestamptz)
   - Unique constraint: (`post_id`, `user_id`, `type`)

7. `reports`
   - `id` (uuid, PK)
   - `target_type` (enum: `post`, `comment`)
   - `target_id` (uuid) — posts.id 또는 comments.id
   - `reporter_id` (uuid, FK → users.id)
   - `reason` (text)
   - `status` (enum: `pending`, `resolved`, `rejected`)
   - `created_at` (timestamptz)
   - `resolved_at` (timestamptz)
   - `resolved_by` (uuid, FK → users.id, nullable)

> RLS 정책:  
> - `posts`, `comments`: `is_hidden = false AND is_deleted = false`인 데이터만 공개.  
> - 작성자 본인은 자신의 글/댓글을 수정/삭제 가능.  
> - `dept_admin`/`admin`은 숨김 처리 가능.

---

### 2.3. 기능 정의 (Feature Spec)

#### 2.3.1. 인증/회원가입

- **로그인 방식**
  - Supabase Auth 이메일 기반(매직링크 or 이메일+비밀번호) 사용.
  - 선택: Google OAuth 등 소셜 로그인은 확장 포인트로 설계.

- **요구사항**
  - 로그인 상태 정보는 클라이언트 전역 상태로 관리 (예: React Context + Supabase auth listener).
  - 로그인하지 않아도 학과 방명록 **읽기만 가능** (v1 기준).
  - 글/댓글 작성·공감·신고는 로그인 필수.

- **로그아웃**
  - 헤더 메뉴에서 로그아웃 버튼 제공, Supabase `signOut` 호출.

#### 2.3.2. 학과 선택 및 학과 페이지

- **학과 검색/목록 보기**
  - 랜딩 페이지에서:
    - 검색창: 학교명/학과명 검색.
    - 추천 학과/최근 본 학과 리스트.
  - 검색 결과 목록에서 학과 클릭 시 `/departments/[slug]` 페이지 이동.

- **학과 생성 (관리 기능, v1 최소화 가능)**
  - 최초에는 seed 데이터로 주요 대학/학과 사전 등록.
  - 나중에 `super_admin`만 학과 추가 가능한 관리 페이지 별도 구현.

- **학과 페이지 기본 레이아웃**
  - 상단: 학과 이름, 학교 이름, 소개 텍스트.
  - 메인 영역: 최신 방명록 목록.
  - 우측 또는 상단: 글 작성 버튼, 정렬/필터 옵션.

#### 2.3.3. 방명록 글(Posts)

- **읽기**
  - Pagination (무한 스크롤 또는 "더 보기" 버튼).
  - 기본 정렬: 최근 작성순.
  - 각 글 카드:
    - 닉네임 또는 "익명"
    - 작성 시각 (상대 시간, 예: "2시간 전")
    - 제목(있다면)
    - 내용 일부(최대 N줄, 더보기로 확장)
    - 공감 수, 댓글 수

- **상세 보기**
  - `/departments/[slug]/posts/[postId]` 페이지 또는 모달.
  - 전체 내용, 댓글 리스트 표시.

- **작성**
  - 글 작성 버튼 클릭 → 모달/별도 페이지에서 입력:
    - 제목 (optional)
    - 내용 (필수)
    - 익명 여부 토글
  - 유효성 검사:
    - 내용 최소 길이 (예: 5자 이상), 최대 길이 (예: 1000자).
  - 작성 완료 시:
    - Supabase에 `insert` 후, 목록에 optimistic update.

- **수정/삭제**
  - 작성자 본인만 가능.
  - 수정 시 수정 이력은 DB에 `updated_at`으로만 관리 (v1).
  - 삭제 시 `is_deleted = true`로 soft delete.

#### 2.3.4. 댓글(Comments)

- **읽기**
  - 글 상세 화면에서 리스트로 표시.
  - 기본 정렬: 작성순(오래된 순 → 최신).

- **작성**
  - 로그인 사용자만.
  - 익명/실명(닉네임) 선택 가능.
  - 내용 최소/최대 길이 제한.

- **수정/삭제**
  - 작성자 본인만.
  - 삭제 시 “삭제된 댓글입니다.”로 표시, `is_deleted = true`.

#### 2.3.5. 공감(좋아요, Reactions)

- **기능**
  - 각 글 카드/상세 화면에 공감 버튼.
  - 클릭 시 toggle:
    - 공감 없으면 생성.
    - 이미 공감한 상태이면 취소 (삭제).

- **제약**
  - 로그인 사용자만 공감 가능.
  - 사용자 1명당 글 1개에 한 번만 공감 가능(`post_reactions` unique).

- **UI**
  - 공감 수 표시.
  - 공감한 상태 시 아이콘 색상 변경.

#### 2.3.6. 신고 및 관리(Reports & Moderation)

- **신고**
  - 각 글/댓글에 "신고" 메뉴.
  - 이유 입력(간단 텍스트).
  - 저장 시 `reports`에 생성, 상태 `pending`.

- **관리자 권한**
  - `dept_admin` 이상:
    - 해당 학과의 신고 리스트 열람.
    - 각 신고에 대해:
      - "숨김 처리" → 대상 `is_hidden = true`, 신고 `status = resolved`.
      - "문제 없음" → 신고 `status = rejected`.
  - `super_admin`:
    - 전 학과 대상 조회 및 조치 가능.

#### 2.3.7. 사용자 프로필

- **기본 정보**
  - 닉네임(`display_name`) 설정/변경.
  - 참여 중인 학과 목록 조회 (`department_members`).

- **학과 참여**
  - 학과 페이지에서 "이 학과 참여하기" 버튼.
  - v1에서는 인증 없이 `status = verified`로 바로 참여 처리(단순화).
    - 이후 대학 이메일 도메인 기반 인증 등으로 확장 가능.

- **내 활동**
  - 내가 쓴 글/댓글 리스트(간단한 목록 페이지).

---

### 2.4. 비기능 요구사항

- **반응형 UI**
  - 모바일 우선(320px 이상) 디자인.
  - Desktop에서는 좌우 여백 및 카드형 레이아웃.

- **성능**
  - 초기 페이지 로딩 시간 최소화:
    - 학과 페이지는 서버 컴포넌트 + SSR로 초기 데이터 일부 제공.
  - 오버페칭 방지를 위해 pagination과 조건 쿼리 사용.

- **보안**
  - Supabase RLS 철저 적용.
  - 클라이언트에서 전달하는 user