// The app's one screen, as plain data built from its state. No protocol code
// in here, so it can be tested on its own (screen.spec.ts).
import type { UiNode } from '@pivi/sdk/ui';
import type { Service } from './service';
import type { Lang, Strings } from './strings';

export const SCREEN_ID = 'browse';
export const SECTIONS = ['watch', 'search', 'about'] as const;
export type Section = (typeof SECTIONS)[number];

export type State = {
	section: Section;
	// The last search sent to the phone, shown with a button to send it again.
	lastQuery?: string;
	// Whether it went out on its own. Searches in quick succession don't, see
	// main.ts, and then the screen asks for a press instead of claiming it did.
	lastSent?: boolean;
	// Newest first, at most MAX_RECENT. Kept in memory only: the app asks for
	// no storage permission just for this.
	recent: string[];
};

export const MAX_RECENT = 5;
// A search box, not an essay. Keeps the link the phone gets reasonable.
export const MAX_QUERY_LENGTH = 200;
const SIDEBAR_WIDTH = '14rem';

export function initialState(): State {
	return { section: 'watch', recent: [] };
}

export function isSection(value: string): value is Section {
	return (SECTIONS as readonly string[]).includes(value);
}

/** The query a submitted search field holds, or undefined when there is nothing to search. */
export function normalizeQuery(value: unknown): string | undefined {
	if (typeof value !== 'string') return undefined;
	const query = value.replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY_LENGTH).trim();
	return query || undefined;
}

/** `recent` with `query` in front, without a duplicate that differs only in case. */
export function addRecent(recent: string[], query: string): string[] {
	const key = query.toLocaleLowerCase();
	return [query, ...recent.filter((entry) => entry.toLocaleLowerCase() !== key)].slice(
		0,
		MAX_RECENT
	);
}

export function buildScreen(state: State, s: Strings, service: Service, lang: Lang): UiNode {
	return {
		type: 'container',
		direction: 'row',
		alignStart: true,
		children: [
			sidebar(state, s),
			{
				type: 'container',
				direction: 'column',
				grow: true,
				children: [mainView(state, s, service, lang)]
			}
		]
	};
}

function sidebar(state: State, s: Strings): UiNode {
	const entries: { id: Section; label: string; icon: string }[] = [
		{ id: 'watch', label: s.navWatch, icon: 'smartphone' },
		{ id: 'search', label: s.navSearch, icon: 'search' },
		{ id: 'about', label: s.navAbout, icon: 'info' }
	];
	return {
		type: 'container',
		direction: 'column',
		width: SIDEBAR_WIDTH,
		sticky: true,
		children: entries.map(
			(entry): UiNode => ({
				type: 'button',
				label: entry.label,
				variant: 'nav',
				icon: entry.icon,
				selected: entry.id === state.section,
				onSelect: `nav:${entry.id}`
			})
		)
	};
}

function mainView(state: State, s: Strings, service: Service, lang: Lang): UiNode {
	if (state.section === 'search') return searchView(state, s, service);
	if (state.section === 'about') return aboutView(s);
	return watchView(s, service, lang);
}

function watchView(s: Strings, service: Service, lang: Lang): UiNode {
	return {
		type: 'container',
		direction: 'column',
		center: true,
		panel: true,
		children: [
			{ type: 'icon', path: 'smartphone', size: 'large' },
			{ type: 'text', value: s.watchHeadline, variant: 'headline' },
			{ type: 'text', value: s.watchBody, variant: 'body' },
			{
				type: 'container',
				direction: 'row',
				wrap: true,
				children: [
					{
						type: 'button',
						label: s.openHome,
						variant: 'solid',
						size: 'lg',
						icon: 'play',
						action: { type: 'openOnPhone', url: service.home }
					},
					...service.shortcuts.map(
						(shortcut): UiNode => ({
							type: 'button',
							label: shortcut.label[lang],
							variant: 'soft',
							size: 'lg',
							icon: shortcut.icon,
							action: { type: 'openOnPhone', url: shortcut.url }
						})
					)
				]
			},
			{ type: 'text', value: s.phoneHint, variant: 'body', lines: 2 }
		]
	};
}

function searchView(state: State, s: Strings, service: Service): UiNode {
	const children: UiNode[] = [
		{
			type: 'textInput',
			label: s.searchLabel,
			placeholder: s.searchPlaceholder,
			search: true,
			onSubmit: 'search'
		}
	];
	if (state.lastQuery) {
		children.push({
			type: 'container',
			direction: 'column',
			panel: true,
			children: [
				{
					type: 'text',
					value: state.lastSent ? s.searchSent(state.lastQuery) : s.searchReady(state.lastQuery),
					variant: 'title',
					lines: 2
				},
				...(state.lastSent
					? [{ type: 'text', value: s.searchSentHint, variant: 'body', lines: 2 } as const]
					: []),
				{
					type: 'container',
					direction: 'row',
					children: [
						{
							type: 'button',
							label: state.lastSent ? s.sendAgain : s.sendToPhone,
							variant: 'solid',
							size: 'lg',
							icon: 'smartphone',
							action: { type: 'openOnPhone', url: service.searchUrl(state.lastQuery) }
						}
					]
				}
			]
		});
	} else {
		children.push({ type: 'text', value: s.searchIntro, variant: 'body', lines: 2 });
	}
	const older = state.recent.filter((query) => query !== state.lastQuery);
	if (older.length) {
		children.push({
			type: 'container',
			direction: 'row',
			wrap: true,
			title: s.recentTitle,
			children: older.map(
				(query): UiNode => ({
					type: 'button',
					label: query,
					variant: 'soft',
					icon: 'history',
					action: { type: 'openOnPhone', url: service.searchUrl(query) }
				})
			)
		});
	}
	return { type: 'container', direction: 'column', children };
}

function aboutView(s: Strings): UiNode {
	return {
		type: 'container',
		direction: 'column',
		panel: true,
		children: [
			{ type: 'text', value: s.aboutHeadline, variant: 'headline' },
			...s.about.map((paragraph): UiNode => ({ type: 'text', value: paragraph, variant: 'body' }))
		]
	};
}
