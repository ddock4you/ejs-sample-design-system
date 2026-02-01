# 디자인 시스템

루트 `README.md`에서 개요를 본 뒤 이 문서를 보면 토큰/SCSS/테마 구조를 빠르게 이해할 수 있습니다.

## 폴더 맵

- 토큰(Figma 추출)
  - `src/client/tokens/tokens.json`
  - `src/client/tokens/tokens.resolved.json`
- 토큰으로 생성된 산출물
  - `src/client/scss/abstracts/_variables.refs.scss` (원본/참조형)
  - `src/client/scss/abstracts/_variables.scss` (해결된 형태)
  - `src/client/scss/abstracts/_responsive-maps.scss` (시맨틱 맵)
  - `src/public/css/tokens.css` (CSS 변수 + 테마 정의)
- SCSS 소스
  - `src/client/scss/app.scss` (엔트리)
  - `src/client/scss/abstracts/_ds.scss` (헬퍼 믹스인)
  - `src/client/scss/components/*` (컴포넌트 스타일)
  - `src/client/scss/pages/*` (가이드 페이지 스타일)
- CSS 출력
  - `src/public/css/app.css`

## 스타일 로딩

- `src/client/views/layout/head.ejs`에서 `/css/tokens.css` (생성된 토큰), `/css/app.css` (SCSS 컴파일)

## 테마

- `<html data-theme="light">` 또는 `data-theme="dark"`로 테마를 구분합니다.
- 클라이언트(`src/client/main.ts`)가 로컬스토리지 또는 prefers-color-scheme을 확인해 초기 테마를 설정하고, 헤더 버튼으로 토글합니다.
- Bootstrap 5.3 컬러 모드와 함께 동기화하기 위해 `data-bs-theme`도 설정합니다.
- 테마 매핑은 `src/public/css/tokens.css`에 기록됩니다.

## CSS/SCSS에서 토큰 사용

### CSS 변수

생성된 변수를 그대로 사용합니다:

```
var(--ds-text)
var(--ds-line)
var(--ds-color-bg-primary)
```

전체 목록: `src/public/css/tokens.css`

### SCSS 변수

해결된 평면 변수:

`src/client/scss/abstracts/_variables.scss`

예시:

```scss
@use "../abstracts/variables" as v;

.example {
  font-family: v.$heading-font-family;
}
```

### 반응형 시맨틱 맵

생성된 맵:

`src/client/scss/abstracts/_responsive-maps.scss`

헬퍼:

`src/client/scss/abstracts/_ds.scss`

사용 패턴:

```scss
@use "../abstracts/ds" as ds;

.box {
  @include ds.ds-prop(padding, ds.sem-number(padding, 12));
}
```
