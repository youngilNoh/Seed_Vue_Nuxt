# Core Web FE Seed

Nuxt 4 + Vue 3 + TypeScript 기반의 관리자 대시보드 시드 프로젝트입니다.
새로운 FE 프로젝트의 **출발점**으로, 아키텍처 패턴과 개발 컨벤션이 사전 구성되어 있습니다.

## 이 Seed에 포함된 것

| 영역 | 구성 요소 | 비고 |
|------|----------|------|
| **프레임워크** | Nuxt 4.2, Vue 3.5, TypeScript 5.8 | SSR 비활성화 (Client-Side SPA) |
| **상태 관리** | Pinia 3.0 + 5-File Store 패턴 | `sample` 모듈 참조 구현 포함 |
| **API 통신** | 3-Tier 아키텍처 (Service → Fetcher → Types) | 인터셉터, 에러 핸들링, 재시도 내장 |
| **UI** | shadcn-nuxt (Reka UI) + Tailwind CSS 4.1 | New York 스타일, Lucide 아이콘 |
| **폼 검증** | Vee-Validate + Zod | 타입 안전 스키마 검증 |
| **다단계 폼** | `useFunnel` composable | 스텝 전환 + 데이터 축적 상태 머신 |
| **테이블** | TanStack Vue Table + Virtual | 정렬, 필터, 페이지네이션, 가상화 |
| **인증** | Microsoft Entra ID (MSAL) 통합 준비 | 미들웨어 패턴 문서화 |
| **다국어** | @nuxtjs/i18n (en/ko) | 정적 JSON 또는 API 로딩 |
| **로깅** | Pino (서버/클라이언트) + useLogger composable | 환경별 로그 레벨 |
| **코드 품질** | ESLint 9 + Prettier + Husky + nano-staged | pre-commit 자동 검사 |
| **테스트** | Vitest + @nuxt/test-utils | happy-dom 환경 |
| **배포** | Docker 멀티스테이지 + 환경 변수 기반 설정 | 실제 환경값은 프로젝트별로 주입 |

---

## Quick Start

```bash
# 1. 이 저장소를 새 프로젝트로 복제
git clone <this-repo-url> my-project
cd my-project

# 2. Git 히스토리 초기화 (선택)
rm -rf .git && git init

# 3. 의존성 설치
npm install

# 4. 환경 파일 생성
cp .env.example .env.development  # 또는 직접 생성

# 5. 개발 서버 실행
npm run dev
```

개발 서버: `http://localhost:3000`

---

## 시작 가이드: Seed를 내 프로젝트로 만들기

이 Seed를 새 프로젝트에 적용할 때 아래 체크리스트를 따르세요.

### 1단계: 프로젝트 정보 변경

- [ ] `package.json` → `name` 필드를 프로젝트명으로 변경
- [ ] `README.md` → 프로젝트에 맞게 재작성
- [ ] `CLAUDE.md` → 프로젝트 도메인에 맞게 수정

### 2단계: 환경 설정

- [ ] `.env.[environment]` 또는 배포 환경 변수에 `NUXT_PUBLIC_API_BASE_URL` 설정
- [ ] 실제 API URL, tenant, client ID 등 프로젝트별 값은 Seed에 커밋하지 않기
- [ ] `nuxt.config.ts` → Entra ID 설정 또는 자체 인증 방식으로 교체

### 3단계: Sample 코드 활용

Seed에 포함된 `sample` 모듈은 **참조 구현**입니다. 새 도메인 모듈을 만들 때 복사하여 사용하세요.

| Sample 파일 | 참조 용도 |
|-------------|----------|
| `app/stores/modules/sample/` | 5-File Store 패턴의 전체 구현 |
| `app/utils/api/sample/service.ts` | Service Layer CRUD 패턴 |
| `app/utils/api/sample/types.ts` | API 요청/응답 타입 정의 방법 |
| `app/pages/sample/index.vue` | CRUD 목록 페이지 (필터 + 테이블 + 상세 + 삭제) |
| `app/pages/sample/create.vue` | 다단계 생성 폼 (Funnel + Zod 검증) |
| `app/composables/useSample/` | 스토어 래핑 Composable 패턴 |
| `app/components/shared/Sample.vue` | 공유 컴포넌트 작성법 |
| `app/utils/constants/sample.ts` | 테이블 컬럼/필터 상수 정의 |

> 프로젝트 기능 구현이 완료되면 `sample` 관련 파일은 삭제해도 됩니다.

### 4단계: 인증 구현

Seed에는 인증 미들웨어가 **패턴만 문서화**되어 있습니다. 프로젝트에 맞게 구현하세요:

```
app/middleware/auth.global.ts  ← 생성 필요
app/stores/modules/auth/       ← 생성 필요 (5-File 패턴)
app/utils/api/auth/service.ts  ← 생성 필요
```

MSAL(Entra ID) 통합이 필요하면 `app/plugins/msal.client.ts`와 `app/composables/useMsal/`이 이미 준비되어 있습니다.

### 5단계: 프로젝트 환경 값 확정

Seed는 실제 조직/환경 URL을 포함하지 않습니다. 프로젝트별 배포 환경에서 필요한 값만 주입하세요:

- `NUXT_ENV` → `development`, `test`, `stage`, `production` 등 프로젝트에서 사용하는 환경 이름
- `NUXT_PUBLIC_API_BASE_URL` → API 서버 base URL
- 환경별 실행 명령이 필요하면 프로젝트 요구사항에 맞게 `package.json`에 별도 스크립트 추가

---

## 아키텍처 개요

### 데이터 흐름

```
Page / Component
    │
    ├─ (UI 상태) → ref() / reactive()  ← 컴포넌트 로컬 상태
    │
    └─ (공유 상태) → Composable (useSample)
                        │
                        └─ Pinia Store (useSampleStore)
                              │
                              ├─ getters.ts  ← 계산된 값
                              ├─ actions.ts  ← 비즈니스 로직 ──→ Service Layer
                              └─ setters.ts  ← 상태 변경            │
                                                                     │
                                                           SampleService.getSamples()
                                                                     │
                                                              apiFetcher.get()
                                                                     │
                                                         ┌───────────┴───────────┐
                                                         │  Interceptor Chain    │
                                                         │  - Request 가공       │
                                                         │  - Response 처리      │
                                                         │  - Error 핸들링       │
                                                         └───────────┬───────────┘
                                                                     │
                                                              $fetch (Nuxt)
                                                                     │
                                                              Backend API
```

### 레이어 규칙

| 레이어 | 위치 | 규칙 |
|--------|------|------|
| **Page** | `app/pages/` | UI 렌더링, 사용자 이벤트 처리. 직접 API 호출 금지 |
| **Composable** | `app/composables/` | Vue Composition API 기반 재사용 로직. 스토어 래핑 |
| **Store** | `app/stores/modules/` | 공유 상태 관리. Service를 통해서만 API 호출 |
| **Service** | `app/utils/api/[module]/service.ts` | API 호출 구현. `apiFetcher`만 사용 |
| **Fetcher** | `app/utils/api/fetcher.ts` | HTTP 래퍼. 인터셉터 + 에러 핸들링 + 재시도 |
| **Types** | `composables/api/types.ts`, `utils/api/[module]/types.ts` | 공통 타입 + 모듈별 타입 |

---

## 프로젝트 구조

```
app/
├── pages/                     # 파일 기반 라우팅 (Nuxt 자동 매핑)
│   ├── index.vue              # 대시보드 (환경 정보 표시)
│   └── sample/                # [참조] CRUD 페이지 예제
│       ├── index.vue          #   목록 (필터 + 테이블 + 상세 + 삭제)
│       └── create.vue         #   다단계 생성 폼 (Funnel 패턴)
│
├── components/
│   ├── ui/                    # shadcn-nuxt 기본 컴포넌트 (수정 금지)
│   ├── features/              # 도메인별 복합 컴포넌트
│   │   └── common/            #   LoadingSkeleton 등 공통 기능 컴포넌트
│   └── shared/                # 도메인 무관 재사용 컴포넌트
│
├── stores/modules/            # Pinia 스토어 (5-File 패턴)
│   └── sample/                # [참조] 완전한 CRUD 스토어 예제
│       ├── index.ts           #   스토어 정의 (state + getters + actions)
│       ├── types.ts           #   상태 인터페이스 + 타입
│       ├── getters.ts         #   계산된 값
│       ├── actions.ts         #   비동기 작업 (Service 호출)
│       └── setters.ts         #   상태 변경 함수
│
├── composables/               # Vue Composition 함수
│   ├── api/types.ts           #   공통 API 타입 (Pagination, ApiOptions 등)
│   ├── useAlert/              #   Toast 알림 (vue-sonner 래핑)
│   ├── useFunnel/             #   다단계 폼 상태 머신
│   ├── useLogger/             #   개발용 로깅
│   ├── useMsal/               #   Entra ID MSAL 인스턴스
│   └── useSample/             #   [참조] 스토어 래핑 composable
│
├── utils/
│   ├── api/
│   │   ├── fetcher.ts         #   apiFetcher (get/post/put/patch/delete)
│   │   └── sample/            #   [참조] Service Layer + Types
│   │       ├── service.ts
│   │       └── types.ts
│   ├── constants/             #   공통 상수 (페이지네이션, 에러 코드 등)
│   ├── cn.ts                  #   Tailwind className 유틸리티
│   └── i18n/                  #   번역 로더 + locale JSON
│
├── config/
│   ├── api/                   #   API 설정, 인터셉터, 에러 핸들러
│   ├── entraID/               #   Azure Entra 인증 설정
│   ├── i18n/                  #   i18n 설정 (en/ko)
│   └── logger/                #   Pino 로깅 설정 (서버/클라이언트)
│
├── plugins/                   #   Nuxt 플러그인 (로거, 에러 핸들러, MSAL 등)
├── layouts/                   #   레이아웃 (default + 커스텀 참조)
├── middleware/                #   라우트 미들웨어 (인증 등 - 직접 구현 필요)
└── assets/css/                #   Tailwind CSS + shadcn 디자인 토큰
```

---

## 포함된 패턴 & 예제

### 1. Pinia 5-File Store 패턴

모든 스토어 모듈은 5개 파일로 관심사를 분리합니다:

```typescript
// stores/modules/[module]/index.ts
export const useModuleStore = defineStore('module', {
    state: (): ModuleState => ({ items: [], loading: false, error: null }),
    getters: moduleGetters,    // getters.ts에서 import
    actions: moduleActions,    // actions.ts에서 import
});
```

```typescript
// stores/modules/[module]/actions.ts
import { ModuleService } from '@/utils/api/[module]/service';

export const moduleActions = {
    async fetchItems(this: any, params?: GetRequest) {
        this.loading = true;
        try {
            const response = await ModuleService.getItems(params);
            this.items = response.rows;
            this.totalCount = response.count;
        } catch (error) {
            this.error = (error as Error).message;
        } finally {
            this.loading = false;
        }
    },
};
```

> 전체 구현: `app/stores/modules/sample/` 참조

### 2. 3-Tier API Service 패턴

```typescript
// utils/api/[module]/service.ts - Layer 1: Service
export const ModuleService = {
    async getItems(params?: GetRequest): Promise<GetResponse> {
        return apiFetcher.get<GetResponse>('/endpoint', { query: params });
    },
    async createItem(payload: PostRequest): Promise<PostResponse> {
        return apiFetcher.post<PostResponse>('/endpoint', payload);
    },
};

// utils/api/[module]/types.ts - Layer 3: Types
export interface GetRequest {
    pagination?: Pagination;
    status?: 'active' | 'inactive';
}
export interface GetResponse {
    rows: Item[];
    count: number;
}
```

```typescript
// utils/api/fetcher.ts - Layer 2: Fetcher (이미 구현됨, 수정 불필요)
// apiFetcher.get<T>(url, options)  → GET
// apiFetcher.post<T>(url, body)    → POST
// apiFetcher.patch<T>(url, body)   → PATCH
// apiFetcher.delete<T>(url)        → DELETE
```

### 3. Funnel (다단계 폼) 패턴

```typescript
type Steps = 'basic-info' | 'detail-config' | 'confirm';

const funnel = useFunnel<Steps>({
    steps: ['basic-info', 'detail-config', 'confirm'],
    onComplete: async (data) => {
        // data = { 'basic-info': {...}, 'detail-config': {...} }
        await store.create(data);
    },
});

// 템플릿에서:
// funnel.currentStep  → 현재 스텝 이름
// funnel.progress     → 진행률 (%)
// funnel.next(data)   → 다음 스텝 (데이터 축적)
// funnel.prev()       → 이전 스텝
```

> 전체 구현: `app/pages/sample/create.vue` 참조

### 4. 폼 검증 패턴 (Vee-Validate + Zod)

```vue
<script setup lang="ts">
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

const schema = z.object({
    email: z.string().email('유효한 이메일을 입력하세요'),
    name: z.string().min(2, '2자 이상 입력하세요'),
});

const { handleSubmit } = useForm({
    validationSchema: toTypedSchema(schema),
});

const onSubmit = handleSubmit((values) => {
    // values는 z.infer<typeof schema> 타입
});
</script>

<template>
    <form @submit="onSubmit">
        <FormField v-slot="{ field }" name="email">
            <FormItem>
                <FormLabel>이메일</FormLabel>
                <FormControl>
                    <Input type="email" v-bind="field" />
                </FormControl>
                <FormMessage />
            </FormItem>
        </FormField>
        <Button type="submit">제출</Button>
    </form>
</template>
```

---

## 레시피

### 새 페이지 추가

```bash
# 파일 생성만으로 라우트 자동 등록
app/pages/my-feature/index.vue     # → /my-feature
app/pages/my-feature/create.vue    # → /my-feature/create
app/pages/my-feature/[id].vue      # → /my-feature/:id (동적 라우트)
```

### 새 도메인 모듈 추가 (Store + Service)

```bash
# 1. Service Layer
mkdir -p app/utils/api/my-feature
# → service.ts, types.ts 생성 (sample 참조)

# 2. Store
mkdir -p app/stores/modules/my-feature
# → index.ts, types.ts, getters.ts, actions.ts, setters.ts 생성

# 3. Composable (선택)
mkdir -p app/composables/useMyFeature
# → index.ts 생성

# 4. 상수 (선택)
# → app/utils/constants/my-feature.ts 생성
```

### shadcn-nuxt 컴포넌트 추가

```bash
npx shadcn-nuxt@latest add [component-name]
# 예: npx shadcn-nuxt@latest add select
# → app/components/ui/select/ 에 자동 생성
```

---

## 기술 스택

| 카테고리 | 기술 | 버전 |
|---------|------|------|
| 프레임워크 | Nuxt | 4.2.2 |
| UI | Vue | 3.5.13 |
| 언어 | TypeScript | 5.8.3 |
| 상태 관리 | Pinia | 3.0.4 |
| UI 라이브러리 | shadcn-nuxt (Reka UI) | latest |
| 스타일링 | Tailwind CSS | 4.1.10 |
| 폼 검증 | Vee-Validate + Zod | 4.15.1 / 3.25.76 |
| 테이블 | TanStack Vue Table | 8.21.3 |
| 가상화 | TanStack Vue Virtual | 3.13.12 |
| 인증 | @azure/msal-browser | 4.27.0 |
| 다국어 | @nuxtjs/i18n | 10.2.1 |
| 로깅 | Pino | 10.1.0 |
| 알림 | vue-sonner | 2.0.9 |
| 유틸리티 | VueUse | 13.9.0 |
| 테스트 | Vitest + @nuxt/test-utils | 3.2.4 |
| Lint | ESLint + Prettier | 9.32.0 / 3.6.2 |
| Git Hooks | Husky + nano-staged | 9.1.7 / 0.8.0 |

---

## 개발 명령어

### 개발 서버

```bash
npm run dev              # 기본 (development 환경)
```

### 빌드

```bash
npm run build            # 기본 빌드
```

### 코드 품질

```bash
npm run lint             # ESLint 검사
npm run lint:fix         # ESLint 자동 수정
npm run typecheck        # TypeScript 타입 검사
```

### 테스트

```bash
npm run test             # 전체 테스트
npm run test:watch       # 워치 모드
npm run test:unit        # 유닛 테스트만
npm run test:related     # 변경 파일 관련 테스트만
```

---

## 코드 컨벤션

### 필수 규칙

| 규칙 | 설정 |
|------|------|
| 들여쓰기 | Tab (4 spaces) |
| 따옴표 | Single quote |
| 세미콜론 | 필수 |
| 줄 길이 | 120자 |
| 컴포넌트 이름 | PascalCase |
| `console.log` | warn (production 배포 시 제거 필요) |

### 패턴 규칙

- **API 호출**: 반드시 Service Layer (`apiFetcher`) 경유. 직접 `$fetch` 사용 금지
- **공유 상태**: Pinia Store 사용. 컴포넌트 간 직접 props 전달 최소화
- **로컬 상태**: `ref()` / `reactive()` 사용
- **컴포넌트 스크립트**: `<script setup lang="ts">` 필수
- **Props 타입**: `defineProps<Props>()` (interface 기반)
- **Import 별칭**: `@/` → `app/`, `~/` → 프로젝트 루트

### Pre-commit Hook

커밋 시 자동 실행:
- `*.ts`, `*.vue` → ESLint 자동 수정 + 관련 테스트 실행
- `*.js`, `*.json`, `*.md` → Prettier 포맷팅

---

## 배포

### Docker

```bash
# 환경별 빌드
docker build --build-arg NUXT_ENV=production -t my-app:prod .
docker build --build-arg NUXT_ENV=test -t my-app:test .

# 실행
docker run -p 3000:3000 my-app:prod
```

멀티스테이지 빌드로 최종 이미지에는 `.output/` 디렉토리만 포함됩니다.

### 환경 구성

환경 이름은 `NUXT_ENV`로 결정하고, API URL은 `NUXT_PUBLIC_API_BASE_URL`로 주입합니다. Seed에는 실제 조직/환경 URL을 포함하지 않습니다.

```bash
NUXT_ENV=development
NUXT_PUBLIC_API_BASE_URL=https://api.example.com
NUXT_PUBLIC_ENABLE_ANALYTICS=false
NUXT_PUBLIC_ENTRA_CLIENT_ID=
NUXT_PUBLIC_ENTRA_TENANT_ID=
```

실제 값은 프로젝트별 `.env.[environment]`, 배포 플랫폼의 환경 변수, 또는 Secret Manager에서 관리하세요.

---

## 주요 설계 결정

| 결정 | 이유 | 설정 위치 |
|------|------|-----------|
| **SSR 비활성화** | 관리자 도구 특성상 SEO 불필요, 보안 고려 | `nuxt.config.ts` → `ssr: false` |
| **환경 변수 기반 설정** | 실제 환경값을 Seed에 커밋하지 않고 배포별로 주입 | `nuxt.config.ts` → `NUXT_ENV`, `NUXT_PUBLIC_API_BASE_URL` |
| **5-File Store 패턴** | 관심사 분리, 대규모 스토어의 유지보수성 | `app/stores/modules/` |
| **Service Layer 분리** | API 로직 재사용, 테스트 용이성, 중앙 에러 처리 | `app/utils/api/` |
| **shadcn-nuxt (New York)** | 커스터마이징 가능, 접근성 내장, TypeScript 지원 | `components.json` |
| **Vee-Validate + Zod** | 타입 안전 검증, 선언적 스키마 | `package.json` |

---

## 참고 자료

- [Nuxt 4](https://nuxt.com/docs) | [Vue 3](https://vuejs.org) | [Pinia](https://pinia.vuejs.org)
- [shadcn-nuxt](https://shadcn-nuxt.com) | [Reka UI](https://reka-ui.com) | [Tailwind CSS](https://tailwindcss.com)
- [Vee-Validate](https://vee-validate.logaretm.com/v4) | [Zod](https://zod.dev) | [TanStack Table](https://tanstack.com/table)
- [Lucide Icons](https://lucide.dev) | [VueUse](https://vueuse.org) | [vue-sonner](https://vue-sonner.vercel.app)
