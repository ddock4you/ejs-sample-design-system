# 컴포넌트

루트 `README.md`에서 소개한 EJS 기반 컴포넌트 운영 흐름을 구체화한 문서입니다.

## EJS 컴포넌트

재사용 가능한 EJS 컴포넌트는 다음 경로에 모여 있습니다:

- `src/client/views/components`

페이지에서 사용하는 예시:

```ejs
<%- include('../../components/button.ejs', { label: 'Save', variant: 'primary', type: 'submit' }) %>
```

## 컴포넌트 스타일

스타일:

- `src/client/scss/components/*`
- 엔트리: `src/client/scss/app.scss`

## 가이드 페이지

- URL: `/guide/components`
- 데이터: `src/server/generated/components.json`
- 생성기: `src/client/scripts/components-to-json.cjs`

수동 생성:

```bash
pnpm components:json
```

## 예시 관리(낮은 유지보수)

컴포넌트 이름별 기본 예시는 자동 생성하고, 추가/변경용 케이스는 아래 파일로 조정합니다.

- `src/client/guide/components.cases.json`

구조:

```json
{
  "button": [
    { "title": "Primary", "props": { "label": "Primary", "variant": "primary" } }
  ]
}
```
