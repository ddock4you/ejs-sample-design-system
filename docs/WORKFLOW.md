# 워크플로우

루트 `README.md`와 함께 살펴보면 개발/빌드 흐름을 더 쉽게 이해할 수 있습니다.

## 설치

```bash
pnpm install
```

## 개발

- `pnpm dev`: 클라이언트 TS, SCSS, 서버(Express)를 병렬로 워치합니다.

```bash
pnpm dev
```

포트 3000이 사용 중이면 아래처럼 변경합니다.

```bash
set PORT=3001 && pnpm dev
```

## 빌드

순서

1. `pnpm gen` (토큰/아이콘/컴포넌트 생성물)
2. SCSS → CSS (`src/public/css/app.css`)
3. 클라이언트 TS → `src/public/js/...`
4. 서버 TS → `dist/server/...`

```bash
pnpm build
```

## 프로덕션 실행

```bash
pnpm start
```

포트 변경 시:

```bash
set PORT=3001 && pnpm start
```

## 생성기(Generators)

### 전체 생성(권장)

```bash
pnpm gen
```

`pnpm gen`은 다음을 순차 실행합니다:

- `pnpm tokens:scss`
- `pnpm icons:json`
- `pnpm components:json`

### 토큰 → SCSS/CSS 변수

```bash
pnpm tokens:scss
```

생성 결과:

- `src/client/scss/abstracts/_variables.refs.scss`
- `src/client/scss/abstracts/_variables.scss`
- `src/client/scss/abstracts/_responsive-maps.scss`
- `src/public/css/tokens.css`

### 아이콘 → JSON

```bash
pnpm icons:json
```

결과:

- `src/server/generated/icons.json`

### 컴포넌트 → JSON

```bash
pnpm components:json
```

결과:

- `src/server/generated/components.json`
