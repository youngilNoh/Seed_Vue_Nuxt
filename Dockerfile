# 1. 빌드 스테이지 (Builder Stage)
# -------------------------------------
FROM node:25-alpine AS builder

# 환경변수 설정 (빌드 시 전달 가능)
ARG NUXT_ENV
ENV NUXT_ENV=${NUXT_ENV}

# 작업 디렉토리 설정
WORKDIR /app

# 의존성 설치를 위해 package.json과 package-lock.json 먼저 복사
COPY package*.json ./
RUN npm ci --include=dev

# 전체 소스 코드 복사
COPY . .

# 환경변수 확인 (디버그용)
RUN echo "================= Build Environment: ${NUXT_ENV} ================="

# Nuxt 설정은 NUXT_ENV를 직접 읽으므로 공통 build 스크립트만 실행
RUN npm run build


# 2. 프로덕션 스테이지 (Production Stage)
# -------------------------------------
FROM node:25-alpine

# 환경변수 설정
ARG NUXT_ENV
ENV NUXT_ENV=${NUXT_ENV}

WORKDIR /app

# 빌드 스테이지에서 생성된 .output 폴더만 복사
COPY --from=builder /app/.output ./.output

# 프로덕션 환경에서는 3000 포트를 사용
EXPOSE 3000

# 애플리케이션 실행
CMD ["node", ".output/server/index.mjs"]
