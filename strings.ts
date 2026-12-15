// The app's own text, in the languages pivi's UI comes in. Written around the
// service's name, so the same strings serve each of the DRM services' apps.
export const LANGS = ['en', 'de'] as const;
export type Lang = (typeof LANGS)[number];

export type Strings = {
	navWatch: string;
	navSearch: string;
	navAbout: string;
	watchHeadline: string;
	watchBody: string;
	openHome: string;
	phoneHint: string;
	searchLabel: string;
	searchPlaceholder: string;
	searchIntro: string;
	searchSent(query: string): string;
	searchReady(query: string): string;
	sendToPhone: string;
	searchSentHint: string;
	sendAgain: string;
	recentTitle: string;
	aboutHeadline: string;
	about: string[];
};

export function strings(lang: Lang, name: string): Strings {
	return lang === 'de' ? german(name) : english(name);
}

function english(name: string): Strings {
	return {
		navWatch: 'Watch',
		navSearch: 'Search',
		navAbout: 'Why not on the TV?',
		watchHeadline: `Watch ${name} on your phone`,
		watchBody: `${name} only plays in its own apps, so pivi can't show it on this TV. Pick something below and your paired phone opens it, in the ${name} app if it's installed.`,
		openHome: `Open ${name}`,
		phoneHint:
			'Your phone asks before it opens anything. Nothing happens? Pair your phone with pivi first.',
		searchLabel: `Search ${name}`,
		searchPlaceholder: 'Title, actor, genre',
		searchIntro: 'Type what you are looking for. The results open on your phone.',
		searchSent: (query) => `Sent the results for "${query}" to your phone.`,
		searchReady: (query) => `The results for "${query}" are ready to open on your phone.`,
		sendToPhone: 'Send to phone',
		searchSentHint: 'Nothing showed up? Make sure your phone is paired, then send it again.',
		sendAgain: 'Send to phone again',
		recentTitle: 'Recent searches',
		aboutHeadline: `Why ${name} doesn't play on pivi`,
		about: [
			`Every stream on ${name} is encrypted with Widevine DRM. Only devices and apps that ${name} has approved get the keys to play it, through ${name}'s own closed apps.`,
			`pivi plays open streams in its own player and is not one of those devices. For the same reason, no open source player can stream ${name}.`,
			`For the big screen, use a TV or streaming stick that has the ${name} app, or cast to one from the ${name} app on your phone.`
		]
	};
}

function german(name: string): Strings {
	return {
		navWatch: 'Ansehen',
		navSearch: 'Suchen',
		navAbout: 'Warum nicht auf dem TV?',
		watchHeadline: `${name} auf dem Handy ansehen`,
		watchBody: `${name} läuft nur in den eigenen Apps, deshalb kann pivi es auf diesem Fernseher nicht zeigen. Wähle unten etwas aus, und dein gekoppeltes Handy öffnet es, in der App von ${name}, wenn sie installiert ist.`,
		openHome: `${name} öffnen`,
		phoneHint:
			'Dein Handy fragt nach, bevor es etwas öffnet. Passiert nichts? Kopple zuerst dein Handy mit pivi.',
		searchLabel: `${name} durchsuchen`,
		searchPlaceholder: 'Titel, Schauspieler, Genre',
		searchIntro: 'Gib ein, wonach du suchst. Die Ergebnisse öffnen sich auf deinem Handy.',
		searchSent: (query) => `Die Ergebnisse für „${query}“ wurden an dein Handy geschickt.`,
		searchReady: (query) =>
			`Die Ergebnisse für „${query}“ können auf deinem Handy geöffnet werden.`,
		sendToPhone: 'Ans Handy senden',
		searchSentHint:
			'Nichts angekommen? Prüfe, ob dein Handy gekoppelt ist, und schicke sie noch einmal.',
		sendAgain: 'Noch einmal ans Handy senden',
		recentTitle: 'Letzte Suchen',
		aboutHeadline: `Warum ${name} nicht auf pivi läuft`,
		about: [
			`Jeder Stream von ${name} ist mit Widevine-DRM verschlüsselt. Nur Geräte und Apps, die ${name} zugelassen hat, bekommen die Schlüssel zum Abspielen, und zwar über die eigenen, geschlossenen Apps von ${name}.`,
			`pivi spielt offene Streams im eigenen Player ab und gehört nicht zu diesen Geräten. Aus demselben Grund kann auch kein Open-Source-Player ${name} streamen.`,
			`Für den großen Bildschirm nimm einen Fernseher oder Streaming-Stick mit der App von ${name}, oder streame aus der App auf deinem Handy dorthin.`
		]
	};
}
