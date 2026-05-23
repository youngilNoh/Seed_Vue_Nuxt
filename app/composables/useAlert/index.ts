/**
 * useAlert Composable
 * Toast 알림을 관리합니다.
 * vue-sonner를 래핑하여 일관된 알림 인터페이스를 제공합니다.
 */

import { toast } from 'vue-sonner';

export function useAlert() {
	const success = (message: string, description?: string) => {
		toast.success(message, { description });
	};

	const error = (message: string, description?: string) => {
		toast.error(message, { description });
	};

	const warning = (message: string, description?: string) => {
		toast.warning(message, { description });
	};

	const info = (message: string, description?: string) => {
		toast.info(message, { description });
	};

	return { success, error, warning, info };
}
