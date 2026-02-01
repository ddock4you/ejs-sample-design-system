# 아이콘

루트 `README.md`에서 설명한 “단일 소스 → 생성물 → 가이드” 루프의 아이콘 파트입니다.

## 단일 소스

- 아이콘 등록: `src/client/scss/icons/_icons.scss`

등록 방식:

```scss
@use "./registry" as icon;

@include icon.ds-register-icon(
  "sun",
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>...</svg>"
);
```

## SCSS API

- 헬퍼 위치: `src/client/scss/icons/_registry.scss`

### `ds-icon-url($name)`

`mask-image`/`background-image`에 바로 쓰는 `url(data:image/svg+xml,...)`을 반환합니다.

### `@mixin ds-icon($name, $size: 1em, $color: currentColor)`

CSS mask 방식 단색 아이콘입니다.

예시:

```scss
@use "../icons/registry" as icon;

.my-icon {
  @include icon.ds-icon("sun", 16px, currentColor);
}
```

### `@mixin ds-icon-bg($name, $size: 1em)`

배경 이미지 방식(멀티 컬러)입니다.

## 가이드 페이지

- URL: `/guide/icons`
- 데이터: `src/server/generated/icons.json` (SCSS를 파싱하여 생성)
- 생성기: `src/client/scripts/icons-to-json.cjs`

수동 생성:

```bash
pnpm icons:json
```
