// Entry point of the app: speaks the host protocol over stdin/stdout (see
// @pivi/sdk/protocol.ts). The service has no public API and every stream it
// serves is Widevine-DRM protected, which pivi's player cannot decrypt. So
// instead of pretending to be a catalog, the app hands the service over to
// the paired phone: its start page, a few shortcuts and search, all opened
// there in the service's own app. The screen says why, honestly.
import { defineApp } from '@pivi/sdk/app';
import { OPEN_ON_PHONE_INTERVAL_MS } from '@pivi/sdk/limits';
import { pickLocale } from '@pivi/sdk/locale';
import {
	addRecent,
	buildScreen,
	initialState,
	isSection,
	normalizeQuery,
	SCREEN_ID,
	type State
} from './screen';
import { SERVICE } from './service';
import { LANGS, strings } from './strings';

let activated = false;
let state: State = initialState();
let lastSentToPhone = -Infinity;

function publishScreen() {
	const lang = pickLocale(app.locale, LANGS, 'en');
	app.publishScreen({
		screenId: SCREEN_ID,
		root: buildScreen(state, strings(lang, SERVICE.name), SERVICE, lang)
	});
}

function onSearch(value: unknown) {
	const query = normalizeQuery(value);
	if (!query) return;
	// The host drops this without a paired phone, and when it comes within a few
	// seconds of the last one, so a quick second search isn't even tried. The
	// screen keeps a button for it, which also says why when it can't send.
	const now = Date.now();
	const send = now - lastSentToPhone >= OPEN_ON_PHONE_INTERVAL_MS;
	if (send) {
		lastSentToPhone = now;
		app.openOnPhone(SERVICE.searchUrl(query));
	}
	state = { ...state, lastQuery: query, lastSent: send, recent: addRecent(state.recent, query) };
	publishScreen();
}

function onUiEvent(eventId: string, value: unknown) {
	if (eventId === 'search') return onSearch(value);
	const section = /^nav:(.+)$/.exec(eventId)?.[1];
	if (section && isSection(section) && section !== state.section) {
		state = { ...state, section };
		publishScreen();
	}
}

const app = defineApp(() => ({
	onActivate() {
		activated = true;
		publishScreen();
	},

	onLocale() {
		if (activated) publishScreen();
	},

	onUiEvent(event) {
		if (event.screenId === SCREEN_ID) onUiEvent(event.eventId, event.value);
	}
}));
