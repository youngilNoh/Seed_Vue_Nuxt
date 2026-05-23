/**
 * useMsal Composable
 * Microsoft Entra ID (Azure AD) 인증을 위한 MSAL 인스턴스를 관리합니다.
 *
 * EntraID 인증을 사용하지 않는 프로젝트에서는 이 composable을 제거하세요.
 * 사용 시에는 msal.client.ts 플러그인과 config/entraID/authConfig.ts 설정이 필요합니다.
 */

import { ref } from 'vue';

export function useMsal() {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- MSAL 인스턴스 타입은 @azure/msal-browser 설치 후 지정
	const msalInstance = ref<any>(null);
	const msalInitialized = ref(false);

	return { msalInstance, msalInitialized };
}
