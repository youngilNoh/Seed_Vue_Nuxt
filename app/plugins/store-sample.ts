/**
 * Store Sample Plugin
 *
 * Pinia 스토어를 플러그인에서 초기화하는 샘플입니다.
 * 앱 시작 시 필요한 공통 데이터를 미리 로드하는 패턴을 보여줍니다.
 *
 * 사용 시나리오:
 * - 앱 전체에서 필요한 enum/lookup 데이터 사전 로드
 * - 인증 상태 복원 후 의존 데이터 로드
 * - 글로벌 설정 초기화
 *
 * 주의: 인증(auth) 관련 초기화는 middleware/auth.global.ts에서 처리합니다.
 * 이 플러그인은 인증 이후 필요한 공통 데이터 초기화에 사용하세요.
 */
export default defineNuxtPlugin({
	name: 'store-sample',
	dependsOn: ['pinia'],
	async setup() {
		// 예시: 앱 시작 시 enum 데이터 사전 로드
		// const enumStore = useEnumStore();
		// await enumStore.fetchEnumOptions();
	},
});
