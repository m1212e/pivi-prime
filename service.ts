// What this app knows about Prime Video: where its own apps open, nothing
// more. Prime Video has no public API and every stream it serves is
// Widevine-DRM protected, so pivi can't list or play anything. What it can do
// is hand a link to the paired phone, where Prime Video's own app (or its
// website) takes over. These are plain https links: phones with the Prime
// Video app installed open them there.
import type { IconRef } from '@pivi/sdk/icons';
import type { Lang } from './strings';

export type Shortcut = {
	id: string;
	label: Record<Lang, string>;
	icon: IconRef;
	url: string;
};

export type Service = {
	name: string;
	// Opens the service's start page, the main button of the app.
	home: string;
	// More places worth a button of their own, after home.
	shortcuts: Shortcut[];
	searchUrl(query: string): string;
};

// Built from the host rather than spelled out, since the links are for the
// phone: the app itself fetches nothing and has no network permission.
const HOST = 'www.primevideo.com';
const link = (path: string) => `https://${HOST}${path}`;

export const SERVICE: Service = {
	name: 'Prime Video',
	home: link('/'),
	shortcuts: [
		{
			id: 'watchlist',
			label: { en: 'Watchlist', de: 'Merkliste' },
			icon: 'bookmark',
			url: link('/mystuff/watchlist')
		}
	],
	searchUrl: (query) => link(`/search/ref=atv_nb_sug?ie=UTF8&phrase=${encodeURIComponent(query)}`)
};
