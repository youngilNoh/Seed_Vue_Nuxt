import { PublicClientApplication } from '@azure/msal-browser';
import { useMsal } from '~/composables/useMsal';
import { getEntraIdAuthConfig } from '~/config/entraID/authConfig';

export default defineNuxtPlugin({
	name: 'msal',
	async setup() {
		const { msalInstance, msalInitialized } = useMsal();

		try {
			const msalConfig = getEntraIdAuthConfig();
			const instance = new PublicClientApplication(msalConfig);

			await instance.initialize();

			msalInstance.value = instance;
			msalInitialized.value = true;
		} catch (_err) {
			msalInitialized.value = true;
		}
	},
});
