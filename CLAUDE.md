# CLAUDE.md

이 파일은 Claude Code (claude.ai/code)가 이 리포지토리에서 작업할 때 참고하는 가이드입니다.

## Project Overview

**Core Web FE Architecture** - Nuxt 4, Vue 3, TypeScript 기반의 FE 프로젝트 아키텍처입니다. 관리자 대시보드 애플리케이션을 위한 표준 아키텍처 패턴, 인증, 상태 관리, API 통신 레이어를 정의한 클라이언트 사이드 SPA(SSR disabled)입니다. 멀티 환경 배포를 지원합니다.

**Tech Stack**: Nuxt 4.2.2, Vue 3.5.13, Pinia 3.0.4, Tailwind CSS 4.1.10, shadcn-nuxt (Reka UI), Vee-Validate + Zod, TanStack Vue Table

## Project-Specific AI Configuration

This project includes specialized AI configuration files in the `.claude/` folder to ensure consistent, high-quality code generation:

### Configuration Files

**[.claude/PERSONAS.md](.claude/PERSONAS.md)** - AI Persona Definitions
- `frontend-specialist` - Nuxt 4, Vue 3, shadcn-nuxt expert
- `state-specialist` - Pinia 3, API architecture, state management expert
- `form-specialist` - Vee-Validate + Zod validation expert
- `quality-engineer` - ESLint, TypeScript, code quality enforcer

**[.claude/PRINCIPLES.md](.claude/PRINCIPLES.md)** - Architecture Principles
- Core design principles (Separation of Concerns, Single Source of Truth, etc.)
- Major technical decisions (SSR disabled, build-time env config, etc.)
- Performance optimization guidelines
- Prohibited practices

### How AI Uses These Files

When you work with Claude Code on this project:

1. **Auto-Activation**: Personas activate based on keywords (e.g., "store" → `state-specialist`)
2. **Pattern Enforcement**: AI follows the 5-file store pattern, 3-tier API architecture, etc.
3. **Quality Standards**: AI applies ESLint rules, TypeScript strict mode, Prettier formatting
4. **Consistency**: All generated code matches existing project patterns

**Example**:
```typescript
// When you ask: "Create a Pinia store for user-profile"
// AI automatically:
// 1. Activates state-specialist persona
// 2. Creates 5-file structure (types.ts, index.ts, getters.ts, actions.ts, setters.ts)
// 3. Uses apiFetcher for API calls
// 4. Follows TypeScript strict mode
// 5. Applies ESLint rules
```

For detailed information, refer to the configuration files in [.claude/](.claude/) folder.

## Development Commands

### Environment-Specific Development
```bash
# Start development server (defaults to development environment)
npm run dev

# Project-specific environment values are provided through .env files
# or deployment environment variables. Do not commit real API URLs.
```

### Building
```bash
# Production build (defaults to development config)
npm run build

# Set NUXT_ENV and NUXT_PUBLIC_API_BASE_URL per deployment target.
```

### Code Quality
```bash
# Run ESLint
npm run lint

# Auto-fix ESLint issues
npm run lint:fix

# TypeScript type checking
npm run typecheck
```

### Preview Built Application
```bash
# Preview production build locally
npm run preview
```

## Architecture

### Directory Structure
```
app/
├── pages/              # File-based routing
│   └── *.vue          # Auto-routed by Nuxt
├── components/
│   ├── features/      # Feature-specific complex components
│   ├── shared/        # Reusable shared components
│   └── ui/            # shadcn-nuxt base UI library
├── stores/
│   └── modules/       # Pinia store modules
│       └── [store]/
│           ├── index.ts    # Store definition
│           ├── types.ts    # TypeScript interfaces
│           ├── getters.ts  # Computed state
│           ├── actions.ts  # Async/sync operations
│           └── setters.ts  # State mutations
├── composables/       # Reusable Vue composition functions
│   ├── api/          # API communication composables
│   ├── useAlert/     # Toast/alert management
│   ├── useBreadcrumb/ # Navigation breadcrumb
│   └── useMenu/      # Menu state management
├── middleware/        # Route guards
│   └── auth.global.ts # Global authentication middleware
├── layouts/          # Page templates (default, permissions, translation)
├── config/
│   └── api/          # API configuration, interceptors, error handling
├── utils/            # Utility functions
│   ├── api/
│   ├── constants/
│   ├── cn.ts         # Tailwind className utility
│   └── history.ts    # Browser history utilities
└── assets/           # Static assets (CSS, images)
```

### Environment Configuration

**Environment Configuration**: Environment name is determined by `NUXT_ENV`; the API base URL is provided through `NUXT_PUBLIC_API_BASE_URL`.
- Use project-specific `.env.[environment]` files or deployment environment variables.
- Do not commit real organization URLs, tenant IDs, client IDs, tokens, or secrets.
- Runtime configuration is defined in [nuxt.config.ts](nuxt.config.ts).

**API URL Configuration**:
각 환경별 API base URL은 `NUXT_PUBLIC_API_BASE_URL`로 주입합니다.

> 실제 URL은 각 프로젝트의 `.env.[environment]`, 배포 플랫폼 환경 변수, 또는 Secret Manager에서 관리하세요.

### State Management Pattern

**Pinia Store Architecture**: All stores follow a modular pattern with separation of concerns:

```typescript
// Typical store structure (see app/stores/modules/auth/index.ts)
export const useAuthStore = defineStore('storeName', {
  state: () => ({ /* state */ }),
  getters: authGetters,    // From getters.ts
  actions: authActions,    // From actions.ts
});
```

**기본 스토어**: 이 아키텍처에는 인증(`auth`), 권한(`permissions`), 역할(`roles`), 사용자(`users`) 등 공통 기능을 위한 기본 스토어가 포함되어 있습니다. 프로젝트 요구사항에 따라 도메인별 스토어를 추가로 생성하세요. 현재 포함된 스토어 목록은 `app/stores/modules/` 디렉토리를 참조하세요.

**Store Organization**: Each store module should contain:
1. `types.ts` - TypeScript interfaces and types
2. `index.ts` - Store definition (state + getters + actions)
3. `getters.ts` - Computed values derived from state
4. `actions.ts` - Async operations and business logic
5. `setters.ts` (optional) - State mutation functions

### Authentication & Authorization

**Global Auth Middleware** ([app/middleware/auth.global.ts](app/middleware/auth.global.ts)):
- Runs on **every** route navigation (client-side only)
- Public routes: `/login` only (line 8)
- Session validation: Calls `authStore.fetchSessionMe()` on first load
- Redirect logic:
  - Authenticated users accessing `/login` → redirect to `/`
  - Unauthenticated users → redirect to `/login` with history clear

**Session Management**:
- Cookie-based authentication (`credentials: 'include'`)
- Session state stored in `authStore` (Pinia)
- User permissions stored in `authStore.permissions` object
- Role-based access control via `userRoleId` and `userRole`

### API Communication

**Centralized API Configuration** ([app/config/api/config.ts](app/config/api/config.ts)):
```typescript
{
  baseURL: config.public.apiBaseUrl,  // Environment-specific
  timeout: 10000,                      // 10 second timeout
  credentials: 'include',              // Cookie-based auth
  retryAttempts: 3,                    // Auto-retry failed requests
  retryDelay: 1000,                    // 1 second between retries
}
```

**API Request Pattern**:
- Use composables from `app/composables/api/` for API calls
- Requests automatically include authentication cookies
- Retry logic for failed requests (3 attempts, 1s delay)
- Centralized error handling via interceptors
- Cache support via `cache: true` option

**API Composables**: Located in `app/composables/api/`, these should be used for all API communication instead of direct fetch calls.

### Component Architecture

**shadcn-nuxt Integration**:
- Component library: [shadcn-nuxt](https://shadcn-nuxt.com/) built on Reka UI
- Style: "New York" variant (see [components.json](components.json))
- Icon library: Lucide Vue Next
- Component directory: `@/components/ui`
- No prefix on components

**Component Organization**:
- `components/ui/` - Base shadcn-nuxt components (button, input, dialog, etc.)
- `components/features/` - Feature-specific complex components
- `components/shared/` - Reusable shared components across features

**Form Validation**:
- Vee-Validate 4.15.1 for form management
- Zod schemas for type-safe validation
- Integration via `@vee-validate/zod`

**Data Tables**:
- TanStack Vue Table 8.21.3 for complex table features
- TanStack Vue Virtual 3.13.12 for large dataset virtualization

### Styling & Design

**Tailwind CSS 4.1.10**:
- Configuration: [tailwind.config.js](tailwind.config.js)
- Main CSS: [app/assets/css/main.css](app/assets/css/main.css)
- Utility-first approach
- Custom className utility: `cn()` from [app/utils/cn.ts](app/utils/cn.ts)

**Code Style Conventions**:
- **Indentation**: Tabs (4 spaces in prettier config)
- **Quotes**: Single quotes
- **Trailing Commas**: ES5 style
- **Component Naming**: PascalCase for Vue components
- **Max Line Length**: 120 characters
- **Semicolons**: Required

**ESLint Rules** ([eslint.config.js](eslint.config.js)):
- No console logs in production (`no-console: warn`)
- Prefer const over let (`prefer-const`)
- Vue 3 best practices enforced
- TypeScript strict rules

## Key Technical Decisions

### Why SSR is Disabled
- Set in [nuxt.config.ts:27](nuxt.config.ts#L27) with `ssr: false`
- Application runs as client-side SPA
- Server routes still available for API endpoints
- Consider re-enabling if SEO becomes important

### Why Environment Variable Config
- Environment name is selected through `NUXT_ENV`
- API base URL is injected through `NUXT_PUBLIC_API_BASE_URL`
- Seed code must not contain real organization URLs or private environment details

### Vue Devtools
- Enabled for all environments **except** production (see [nuxt.config.ts](nuxt.config.ts))
- Timeline feature included for debugging

## Common Development Workflows

### Adding a New Page
1. Create `.vue` file in `app/pages/` (automatically routed by Nuxt)
2. Add route to breadcrumb configuration if needed (`useBreadcrumb` composable)
3. Update menu structure if navigation item needed (`useMenu` composable)
4. Auth middleware runs automatically (no need to add manually)

### Adding a New Store Module
1. Create directory in `app/stores/modules/[module-name]/`
2. Required files:
   - `types.ts` - Define state interface and types
   - `index.ts` - Define store with state, getters, actions
   - `getters.ts` - Export getters object
   - `actions.ts` - Export actions object
   - `setters.ts` (optional) - Export setter functions
3. Auto-loaded by Pinia (configured in [nuxt.config.ts:40](nuxt.config.ts#L40))
4. Import via `import { useYourStore } from '~/stores'`

### Adding a New API Endpoint
1. Create or update composable in `app/composables/api/`
2. Use centralized API config from `app/config/api/`
3. Leverage retry logic and error handling (already configured)
4. Return typed responses with TypeScript interfaces

### Working with Forms
1. Use Vee-Validate for form state management
2. Define Zod schema for validation rules
3. Use shadcn-nuxt form components from `@/components/ui`
4. Example pattern:
   ```typescript
   import { useForm } from 'vee-validate';
   import { toTypedSchema } from '@vee-validate/zod';
   import * as z from 'zod';

   const schema = z.object({
     email: z.string().email(),
     password: z.string().min(8),
   });

   const { handleSubmit } = useForm({
     validationSchema: toTypedSchema(schema),
   });
   ```

### Notifications & Alerts
- Use `useAlert` composable from [app/composables/useAlert/](app/composables/useAlert/)
- Powered by vue-sonner for toast notifications
- Centralized alert state management

## Docker Deployment

**Multi-stage Dockerfile**:
- **Builder stage**: Node 25 Alpine, npm install, environment-specific build
- **Production stage**: Minimal image with only `.output` directory
- **Port**: 3000
- **Build**: Uses `npm run build:[env]` based on target environment

**Build Example**:
```dockerfile
# Builds with NUXT_ENV=production baked in
docker build --build-arg BUILD_ENV=production -t my-app .
```

## Testing

**Testing Framework**: Vitest + @nuxt/test-utils

### Test Commands
```bash
npm run test              # 전체 테스트 실행
npm run test:watch        # 워치 모드
npm run test:unit         # 유닛 테스트만
npm run test:related      # 변경된 파일 관련 테스트만
```

### Test Directory Structure
```
tests/
├── unit/                          # 유닛 테스트
│   ├── components/features/      # app/components/features 구조 미러링
│   ├── composables/              # app/composables 구조 미러링
│   ├── pages/                    # app/pages 구조 미러링
│   ├── stores/modules/           # app/stores/modules 구조 미러링
│   └── utils/api/                # app/utils/api 구조 미러링
└── setup.ts                      # 전역 설정 (vue-sonner 등 공통 모킹)
```

### CI Integration
- **PR 생성 시**: `.github/workflows/test.yml` - 테스트 자동 실행
- **Merge 후**: `.github/workflows/ci-auto.yml` - 테스트 통과 후 배포

### Current Quality Gates
- `npm run typecheck` - TypeScript validation
- `npm run lint` - ESLint checks
- `npm run test` - Vitest unit tests
- Pre-commit hooks via Husky + nano-staged

## Important Patterns

### Type Safety
- **Strict TypeScript**: Enabled throughout the project
- **Store Types**: Define in `types.ts` for each store module
- **API Types**: Define interfaces for all API request/response payloads
- **Component Props**: Use `defineProps<Props>()` with interface

### Error Handling
- **API Errors**: Centralized via interceptors in `app/config/api/error-handler.ts`
- **Auth Errors**: Handled by auth middleware, redirects to login
- **User Notifications**: Use `useAlert` composable for user-facing errors

### State Management Best Practices
- **Single Source of Truth**: Use Pinia stores for shared state
- **Local State**: Use Vue's `ref()`/`reactive()` for component-local state
- **Computed Values**: Define in store `getters.ts`, not in actions
- **Async Operations**: Define in store `actions.ts`
- **Direct Mutations**: Use `setters.ts` or mutate state in actions

### Composables vs Utilities
- **Composables** (`app/composables/`): Vue-specific, use composition API, can access stores/router
- **Utilities** (`app/utils/`): Pure functions, no Vue dependencies, framework-agnostic

### Import Aliases
- `@/` → `app/` directory
- `~/` → Project root
- Example: `import { useAuthStore } from '~/stores'`

## Code Migration Notes

This project recently migrated to Nuxt 4. Key changes:
- Updated Pinia integration to 3.0.4
- Migrated to Tailwind CSS 4.1.10
- Updated shadcn-nuxt components
- Fixed Nuxt warnings related to imports and component usage

When adding new code, ensure compatibility with:
- Nuxt 4.2.2+ patterns
- Vue 3.5+ Composition API
- Pinia 3.0+ (not Vuex)
- Tailwind CSS 4.1+ (new @tailwindcss/vite plugin)
