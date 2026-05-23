# PRINCIPLES.md - Core Web FE Architecture Principles

이 파일은 FE 프로젝트 아키텍처의 설계 철학, 기술적 결정, 아키텍처 원칙을 문서화합니다. 이 아키텍처를 기반으로 생성되는 모든 프로젝트에서 공통으로 적용되는 원칙입니다.

## Overview

Understanding **why** decisions were made is as important as knowing **what** to build. This document provides the rationale behind key technical choices and establishes principles for future decisions.

---

## Core Design Principles

### 1. Separation of Concerns

**Definition**: Each layer of the application has a single, well-defined responsibility.

**Layers**:
- **Presentation Layer**: Vue components ([app/pages/](app/pages/), [app/components/](app/components/))
  - Responsibility: User interface and interaction
  - Concerns: Rendering, user input, visual feedback

- **State Management Layer**: Pinia stores ([app/stores/modules/](app/stores/modules/))
  - Responsibility: Application state and business logic
  - Concerns: State persistence, computed values, state mutations

- **Service Layer**: API communication ([app/utils/api/[module]/service.ts](app/utils/api/))
  - Responsibility: External communication
  - Concerns: HTTP requests, data transformation, API contracts

- **Type Layer**: TypeScript interfaces (`types.ts` files)
  - Responsibility: Type safety and contracts
  - Concerns: Data structures, API contracts, state shapes

- **Configuration Layer**: Settings and interceptors ([app/config/](app/config/))
  - Responsibility: Application configuration
  - Concerns: API config, interceptors, error handling, logging

**Benefits**:
- Clear boundaries reduce coupling
- Easy to test each layer independently
- Changes in one layer don't cascade to others
- Onboarding is faster with clear structure

**Example**:
```
User clicks "Save" button
  ↓
Component emits event
  ↓
Component calls store action
  ↓
Store action calls Service layer
  ↓
Service calls apiFetcher
  ↓
apiFetcher calls $fetch with interceptors
  ↓
Response processed by error handler
  ↓
Store updates state via setters
  ↓
Component re-renders via computed
```

### 2. Single Source of Truth

**Definition**: Each piece of data has exactly one authoritative source.

**Implementation**:
- State lives in Pinia stores, **never** in components
- Components access state via `computed` properties
- Multiple components share the same store instance
- Local state is minimized (UI-only concerns like `isOpen`, `isHovered`)

**Benefits**:
- No state synchronization bugs
- Predictable data flow
- Easy debugging (one place to check)
- Automatic reactivity across components

**Example - WRONG**:
```vue
<!-- ❌ BAD: State duplicated across components -->
<script setup>
const users = ref([]);  // Each component has own copy
const fetchUsers = async () => {
  users.value = await fetch('/api/users');
};
</script>
```

**Example - CORRECT**:
```vue
<!-- ✅ GOOD: Single source of truth in store -->
<script setup>
import { useUserStore } from '~/stores';
const userStore = useUserStore();
const users = computed(() => userStore.getUsers);  // Shared state
</script>
```

### 3. Type Safety First

**Definition**: Leverage TypeScript's type system to catch errors at compile time.

**Implementation**:
- All API requests/responses have interfaces
- All store state has interfaces
- All component props use `defineProps<Props>()`
- `any` type is warned by ESLint (must justify usage)
- Strict mode enabled in `tsconfig.json`

**Benefits**:
- Catch errors before runtime
- Better IDE autocomplete
- Self-documenting code
- Refactoring confidence

**Example**:
```typescript
// ✅ Type-safe API call
interface UserGetRequest {
  pagination?: Pagination;
  search?: string;
}

interface UserGetResponse {
  rows: User[];
  count: number;
}

export const UserService = {
  async getUsers(params?: UserGetRequest): Promise<UserGetResponse> {
    return apiFetcher.get<UserGetResponse>('/user', { query: params });
  },
};

// TypeScript ensures:
// - Request params match UserGetRequest
// - Response shape matches UserGetResponse
// - Store action receives correct types
```

### 4. Composition over Inheritance

**Definition**: Build functionality by composing small, reusable pieces rather than inheriting from base classes.

**Implementation**:
- Vue 3 Composition API (`<script setup>`)
- Composables for logic reuse ([app/composables/](app/composables/))
- Pinia stores for state composition
- **No mixins** (deprecated in Vue 3)

**Benefits**:
- More flexible than class inheritance
- Explicit dependencies
- Tree-shakeable
- Easier to understand

**Example**:
```typescript
// ✅ Composition via composables
import { useAlert } from '@/composables/useAlert';
import { useBreadcrumb } from '@/composables/useBreadcrumb';
import { useAuthStore } from '~/stores';

// Compose multiple behaviors
const alert = useAlert();
const breadcrumb = useBreadcrumb();
const authStore = useAuthStore();

// Each composable is independent and reusable
```

### 5. Immutability

**Definition**: State changes create new references instead of mutating existing objects.

**Implementation**:
- Setter functions create new arrays/objects
- Spread operator for updates
- No direct property assignment for nested objects
- Pinia detects changes via reference comparison

**Benefits**:
- Predictable state updates
- Easy to track changes
- Time-travel debugging possible
- Vue's reactivity works correctly

**Example**:
```typescript
// ❌ BAD: Mutating existing reference
export const userSetters = {
  updateUser(state: any, updatedUser: User) {
    const user = state.users.find(u => u.id === updatedUser.id);
    Object.assign(user, updatedUser);  // WRONG: mutates object
  },
};

// ✅ GOOD: Creating new reference
export const userSetters = {
  updateUser(state: any, updatedUser: User) {
    state.users = state.users.map(user =>
      user.id === updatedUser.id ? { ...user, ...updatedUser } : user
    );  // CORRECT: new array with new object
  },
};
```

---

## Major Technical Decisions

### 1. SSR Disabled (`ssr: false`)

**선택**: Server-Side Rendering 비활성화, Client-side SPA로 운영

**Trade-offs**:

| Pros | Cons |
|------|------|
| ✅ Simpler deployment | ❌ No SEO benefits |
| ✅ Faster development | ❌ Slower initial page load |
| ✅ Reduced server load | ❌ No server-side data fetching |
| ✅ Security (no server data exposure) | ❌ Can't use server routes easily |

> **구현 참조**: [nuxt.config.ts](nuxt.config.ts) - `ssr: false` 설정

### 2. Environment Variable Configuration

**선택**: `NUXT_ENV` 환경 변수를 통해 빌드 타임에 환경 결정 (런타임 아님)

**Trade-offs**:

| Pros | Cons |
|------|------|
| ✅ 실제 조직 URL을 Seed에 커밋하지 않음 | ❌ 프로젝트별 환경 변수 관리가 필요 |
| ✅ 배포 환경별 API URL 교체가 명확함 | ❌ 설정 누락 시 API base URL이 비어 있을 수 있음 |
| ✅ 공개 설정과 비밀값을 분리하기 쉬움 | ❌ Secret Manager/배포 플랫폼과의 연결 규칙이 필요 |

> **구현 참조**: [nuxt.config.ts](nuxt.config.ts) - `NUXT_ENV`, `NUXT_PUBLIC_API_BASE_URL`

### 3. Pinia 5-File Store Pattern

**선택**: 모든 스토어를 5개 파일 구조로 엄격하게 분리

**근거**:
- **관심사 분리**: 각 파일이 단일 책임
- **타입 안전성**: 타입을 별도 정의, 필요한 곳에서 import
- **테스트 용이성**: getters, actions, setters를 독립적으로 테스트 가능
- **가독성**: 거대한 단일 파일 방지
- **팀 협업**: 여러 개발자가 다른 파일에서 동시 작업 가능

**Benefits vs. Single-File Stores**:

| 5-File Pattern | Single File |
|----------------|-------------|
| ✅ Clear separation | ❌ Mixed concerns |
| ✅ Easy to navigate | ❌ Long files (500+ lines) |
| ✅ Parallel development | ❌ Merge conflicts |
| ✅ Focused testing | ❌ Hard to test parts |
| ✅ Explicit imports | ❌ Implicit dependencies |

**패턴 예시**:
```typescript
// types.ts - Domain models
export interface UserState { /* ... */ }
export interface User { /* ... */ }

// index.ts - Store definition
export const useUserStore = defineStore('users', {
  state: (): UserState => ({ /* ... */ }),
  getters: userGetters,
  actions: userActions,
});

// getters.ts - Computed values
export const userGetters = { /* ... */ };

// actions.ts - Business logic
export const userActions = { /* ... */ };

// setters.ts - State mutations
export const userSetters = { /* ... */ };
```

> **구현 참조**: [app/stores/modules/](app/stores/modules/) 디렉토리 구조

### 4. 3-Tier API Architecture

**선택**: API 통신을 Service → apiFetcher → Types 3개 레이어로 분리

**레이어 구조**:
1. **Service Layer** - 비즈니스 로직과 API 계약 (예: `UserService.getUsers()`)
2. **API Fetcher** - HTTP 메서드 래퍼, 인터셉터 체인, 에러 처리 위임
3. **Type Definitions** - 공유 타입 및 모듈별 요청/응답 인터페이스

**데이터 흐름**:
```
Store Action → Service → apiFetcher → Interceptors → $fetch → API
                  ↓           ↓            ↓
              Types      HTTP Method   Error Handler
```

**Trade-offs**:

| With 3-Tier | Without (Direct fetch) |
|-------------|------------------------|
| ✅ Centralized error handling | ❌ Error handling in every call |
| ✅ Type-safe | ❌ No type safety |
| ✅ Auto-retry | ❌ Manual retry logic |
| ✅ Interceptors | ❌ Duplicate headers/auth |
| ✅ Cache support | ❌ No caching |
| ✅ Easy to test | ❌ Hard to mock |

> **구현 참조**: [app/utils/api/](app/utils/api/) 및 [app/config/api/](app/config/api/)

### 5. shadcn-nuxt Component Library

**선택**: 모든 UI 컴포넌트에 shadcn-nuxt 사용 (코드 소유권 기반)

**선택 근거**:
- **코드 소유권**: 컴포넌트가 코드베이스에 존재 (`@/components/ui/`)
- **Tailwind Native**: Tailwind CSS 기반, 런타임 오버헤드 없음
- **접근성**: Reka UI (Vue용 Radix UI) 기반
- **Tree-Shakeable**: 사용하는 것만 포함

**vs. Other UI Libraries**:

| shadcn-nuxt | Vuetify | PrimeVue |
|-------------|---------|----------|
| ✅ Tailwind-first | ❌ Material Design | ❌ Own styling |
| ✅ Code ownership | ❌ External dependency | ❌ External dependency |
| ✅ No runtime cost | ❌ Large bundle | ❌ Large bundle |
| ✅ Full customization | ❌ Theme constraints | ❌ Theme constraints |
| ✅ Accessibility built-in | ✅ Good a11y | ⚠️ Mixed a11y |

> **구현 참조**: [components.json](components.json) 및 [app/components/ui/](app/components/ui/)

### 6. Vee-Validate + Zod for Forms

**선택**: Vee-Validate (폼 관리) + Zod (검증 스키마)로 타입 안전 폼 구성

**vs. Alternatives**:

| Vee-Validate + Zod | Vuelidate | Manual |
|--------------------|-----------|--------|
| ✅ Type-safe | ❌ Not type-safe | ❌ No types |
| ✅ Declarative | ✅ Declarative | ❌ Imperative |
| ✅ Reusable schemas | ⚠️ Reusable validators | ❌ No reuse |
| ✅ Rich validators | ⚠️ Basic validators | ❌ Manual logic |
| ✅ Vue 3 native | ✅ Vue 3 native | ✅ No library |

**핵심 이점**: Zod 스키마에서 TypeScript 타입을 자동 추론하여 검증 로직과 타입 정의를 단일 소스로 관리

> **구현 참조**: [PERSONAS.md](.claude/PERSONAS.md) - `form-specialist` 페르소나의 Zod 패턴

### 7. Cookie-Based Authentication

**선택**: HTTP-only 쿠키 기반 인증 (localStorage/sessionStorage JWT 대신)

**vs. Alternatives**:

| HTTP-Only Cookies | localStorage JWT | sessionStorage JWT |
|-------------------|------------------|-------------------|
| ✅ XSS protected | ❌ XSS vulnerable | ❌ XSS vulnerable |
| ✅ CSRF protection possible | ❌ No CSRF protection | ❌ No CSRF protection |
| ✅ Automatic expiration | ❌ Manual expiration | ❌ Tab-based expiration |
| ✅ OAuth compatible | ⚠️ Manual OAuth flow | ⚠️ Manual OAuth flow |
| ❌ CSRF risk (mitigated) | ✅ No CSRF risk | ✅ No CSRF risk |

**보안 고려사항**:
- HttpOnly 쿠키로 JavaScript 접근 차단 (XSS 방어)
- SameSite 속성으로 CSRF 보호
- Same-origin으로만 쿠키 전송
- OAuth 리다이렉트의 안전한 처리

> **구현 참조**: [app/middleware/auth.global.ts](app/middleware/auth.global.ts)

### 8. Multi-Environment Support

**선택**: 8개 독립 배포 환경 지원

멀티 환경 전략은 환경 격리를 통한 안전한 배포 파이프라인(dev → test → stage → uat → production)을 보장하고, 지역별 변형을 독립적으로 관리할 수 있게 합니다.

> **구현 참조**: [nuxt.config.ts](nuxt.config.ts) - 환경별 설정 및 `.env.[environment]` 파일

---

## Prohibited & Discouraged Practices

금지 사항은 위에서 정의한 원칙들에 근거합니다:
- **관심사 분리** → 직접 state mutation 금지, 직접 $fetch 금지
- **단일 진실 공급원** → 공유 데이터의 로컬 상태 저장 금지
- **타입 안전성 우선** → 정당한 이유 없는 `any` 타입 금지
- **상속보다 합성** → Options API 금지

---

## Performance Optimization Principles

### 1. Code Splitting

**Nuxt Auto Code Splitting**:
- Each page is a separate chunk
- Dynamic imports for heavy components
- Lazy loading for modal/dialog components

**Example**:
```typescript
// ✅ Lazy load modal
const UserModal = defineAsyncComponent(() =>
  import('@/components/features/users/modals/UserModal.vue')
);
```

### 2. State Management

**Best Practices**:
- Normalize data (avoid deep nesting)
- Use getters for computed values
- Avoid storing derived data in state

**Example**:
```typescript
// ❌ BAD: Storing derived data
state: {
  users: [...],
  activeUsers: [...],  // Derived from users
}

// ✅ GOOD: Compute on demand
state: {
  users: [...],
}
getters: {
  activeUsers: (state) => state.users.filter(u => u.status === 'ACTIVE'),
}
```

### 3. API Optimization

**Built-in Features**:
- Response caching (via `cache: true` option)
- Request debouncing (implement in components)
- Pagination for large datasets

**Example**:
```typescript
// Enable caching for lookup data
const data = await EnumService.getEnums({ cache: true, cacheTtl: 3600000 });
```

### 4. Component Optimization

**Vue 3 Performance**:
- `<script setup>` is faster than Options API
- Avoid unnecessary reactivity (`shallowRef` for large objects)
- Use `v-show` vs `v-if` appropriately

**Example**:
```vue
<!-- ✅ v-show for frequent toggles -->
<div v-show="isVisible">Content</div>

<!-- ✅ v-if for rare toggles -->
<div v-if="hasPermission">Admin Panel</div>
```

---

## Decision-Making Framework

When making architectural decisions, consider:

1. **Consistency**: Does it align with existing patterns?
2. **Type Safety**: Is it type-safe and compile-time checked?
3. **Maintainability**: Will it be easy to understand in 6 months?
4. **Performance**: What is the runtime/bundle size impact?
5. **Team Velocity**: Does it speed up or slow down development?
6. **Testability**: Can it be easily tested?

**Priority Order**:
1. Security
2. Correctness
3. Maintainability
4. Performance
5. Developer Experience

---

## References

### Configuration Files
- [nuxt.config.ts](nuxt.config.ts) - Nuxt configuration and environment setup
- [tsconfig.json](tsconfig.json) - TypeScript strict mode configuration
- [eslint.config.js](eslint.config.js) - ESLint rules and code quality
- [components.json](components.json) - shadcn-nuxt configuration

### Code Examples
- **5-File Store**: [app/stores/modules/users/](app/stores/modules/users/)
- **API Service**: [app/utils/api/users/service.ts](app/utils/api/users/service.ts)
- **API Fetcher**: [app/utils/api/fetcher.ts](app/utils/api/fetcher.ts)
- **Auth Middleware**: [app/middleware/auth.global.ts](app/middleware/auth.global.ts)

### Documentation
- [CLAUDE.md](CLAUDE.md) - Project architecture overview
- [PERSONAS.md](.claude/PERSONAS.md) - AI persona definitions
- [PERSONAS.md](.claude/PERSONAS.md) - AI persona definitions and code patterns
