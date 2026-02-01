## EJS 샘플 디자인 시스템 (레거시 친화)

Express + EJS + SCSS 기반(레거시 친화 스택)에서 **디자인 시스템을 “운영 가능한 형태”로 굴리기 위한 샘플**입니다.  
디자인 토큰(테마/반응형 포함)을 중심으로 스타일 파이프라인을 만들고, 아이콘/컴포넌트를 **단일 소스(Source of Truth) + 자동 생성물 + 가이드 페이지** 루프로 관리합니다.

### 핵심 아이디어 (BLOG_POST 요약)

- **토큰을 “코드가 소비하는 인터페이스”로 정의**: 값(px/색상)을 직접 쓰지 않고, 의미 있는 이름(토큰)만 사용합니다.
- **테마는 CSS 변수로 런타임 전환**: `<html data-theme="light|dark">` + `tokens.css` 조합으로 즉시 반영합니다.
- **반응형 스케일은 SCSS map + 헬퍼로 캡슐화**: 컴포넌트는 “정책 호출”만 하고 실제 분기/미디어쿼리는 내부에서 처리합니다.
- **Storybook 없이도 기준을 공유**: `/guide/icons`, `/guide/components`로 “현재 코드 기준 정답 UI”를 항상 확인합니다.

관련 글: `BLOG_POST.md`, `BLOG_POST_PART2.md`

## 빠른 시작

### 요구 사항

- **Node.js**: LTS 권장
- **pnpm**: `package.json`의 `packageManager` 기준 사용

### 설치

```bash
pnpm install
```

### 개발 서버 실행

```bash
pnpm dev
```

기본 포트는 `3000`입니다. 포트 변경:

- **bash**

```bash
PORT=3001 pnpm dev
```

- **Windows CMD**

```bash
set PORT=3001 && pnpm dev
```

- **PowerShell**

```powershell
$env:PORT=3001; pnpm dev
```

### 주요 페이지

- **Home**: `/`
- **아이콘 가이드**: `/guide/icons`
- **컴포넌트 가이드**: `/guide/components`
- **(샘플) Todo CRUD**: `/todos`

## 스크립트 (중요)

### 개발

- `pnpm dev`: 아래 3개 watcher를 동시에 실행합니다.
  - **client TS**: `tsc -p tsconfig.client.json --watch` → `src/public/js/**`로 출력
  - **scss**: `pnpm gen` 1회 실행 후 `sass --watch`로 `src/public/css/app.css` 갱신
  - **server**: `ts-node-dev`로 Express 서버 실행

### 생성(Generators): “단일 소스 → 생성물” 갱신

```bash
pnpm gen
```

실행 내용:

- `pnpm tokens:scss`
  - 입력: `src/client/tokens/tokens.json` 등
  - 출력:
    - `src/client/scss/abstracts/_variables.refs.scss`
    - `src/client/scss/abstracts/_variables.scss`
    - `src/client/scss/abstracts/_responsive-maps.scss`
    - `src/public/css/tokens.css`
- `pnpm icons:json`
  - 입력(단일 소스): `src/client/scss/icons/_icons.scss`
  - 출력: `src/server/generated/icons.json`
- `pnpm components:json`
  - 입력(단일 소스): `src/client/views/components/*.ejs`
  - 출력: `src/server/generated/components.json`

### 빌드/프로덕션 실행

```bash
pnpm build
pnpm start
```

## 운영 루프(가이드가 최신이 아닐 때 꼭 확인)

`pnpm dev`의 SCSS watcher는 시작할 때만 `pnpm gen`을 1회 실행합니다.  
따라서 아래 소스를 바꿨다면, 목록/메타데이터는 자동 갱신되지 않을 수 있습니다.

- 아이콘 단일 소스: `src/client/scss/icons/_icons.scss`
- 컴포넌트 단일 소스: `src/client/views/components/*.ejs`
- 컴포넌트 예시 케이스: `src/client/guide/components.cases.json`

이럴 때는 아래 중 하나를 실행하세요.

```bash
pnpm icons:json
pnpm components:json
# 또는
pnpm gen
```

## 디자인 시스템 구조

### 스타일 로딩 흐름

- **생성된 토큰 CSS 변수**: `src/public/css/tokens.css`
- **컴파일된 앱 스타일**: `src/public/css/app.css` (엔트리: `src/client/scss/app.scss`)

### 테마

- `<html data-theme="light|dark">`로 테마를 적용합니다.
- 클라이언트 스크립트(`src/client/main.ts`)가 초기 테마를 설정하고 토글을 제공합니다.
- Bootstrap 5.3 컬러 모드도 같이 맞추기 위해 `data-bs-theme`도 설정합니다.

### 반응형/스케일 토큰 사용(개발자 경험)

값을 직접 쓰지 않고 아래 패턴을 사용합니다.

- 색/테마: `var(--ds-...)`
- 반응형 스케일: `@include ds.ds-prop(..., ds.sem-number(...))`

구현/헬퍼: `src/client/scss/abstracts/_ds.scss`

## 아이콘 시스템

- 단일 소스: `src/client/scss/icons/_icons.scss`
- SCSS API: `src/client/scss/icons/_registry.scss`
  - `ds-icon-url($name)`
  - `@mixin ds-icon($name, $size, $color)` (mask 기반 단색)
  - `@mixin ds-icon-bg($name, $size)` (background-image 기반)
- 가이드: `/guide/icons` (데이터: `src/server/generated/icons.json`)

## 컴포넌트 시스템 (EJS)

- 단일 소스: `src/client/views/components/*.ejs`
- 스타일: `src/client/scss/components/_*.scss` (엔트리에서 `@use`)
- 가이드: `/guide/components` (데이터: `src/server/generated/components.json`)
- 예시 케이스 오버라이드: `src/client/guide/components.cases.json`

## 폴더 구조

- `src/server/`: Express + MVC(컨트롤러/라우트) + 가이드 JSON 로드
- `src/client/views/`: EJS 레이아웃/페이지/컴포넌트
- `src/client/scss/`: SCSS 엔트리(`app.scss`)와 디자인 시스템(토큰/헬퍼/컴포넌트/가이드 페이지)
- `src/client/tokens/`: 토큰 원본(JSON)
- `src/client/scripts/`: 토큰/아이콘/컴포넌트 생성기(Node 스크립트)
- `src/server/generated/`: 생성된 가이드 데이터(JSON)
- `src/public/`: 정적 자원(CSS/JS)
- `src/shared/`: 클라이언트/서버 공유 타입

## 추가 문서

- `docs/WORKFLOW.md`: 명령어/빌드 파이프라인
- `docs/DESIGN_SYSTEM.md`: 토큰/테마/SCSS 사용법
- `docs/ICONS.md`: 아이콘 레지스트리와 `/guide/icons`
- `docs/COMPONENTS.md`: EJS 컴포넌트와 `/guide/components`

