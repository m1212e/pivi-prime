import { describe, expect, it } from 'vitest';
import { appScreenSchema, uiNodeChildren, type UiNode } from '@pivi/sdk/ui';
import {
	addRecent,
	buildScreen,
	initialState,
	MAX_QUERY_LENGTH,
	MAX_RECENT,
	normalizeQuery,
	SECTIONS,
	type State
} from './screen';
import { SERVICE } from './service';
import { LANGS, strings } from './strings';

function nodes(root: UiNode): UiNode[] {
	return [root, ...uiNodeChildren(root).flatMap(nodes)];
}

function phoneLinks(root: UiNode): string[] {
	return nodes(root).flatMap((node) =>
		'action' in node && node.action?.type === 'openOnPhone' ? [node.action.url] : []
	);
}

function texts(root: UiNode): string[] {
	return nodes(root).flatMap((node) => (node.type === 'text' ? [node.value] : []));
}

const searched: State = {
	section: 'search',
	lastQuery: 'stranger things',
	lastSent: true,
	recent: ['stranger things', 'dune']
};

describe('the screen', () => {
	for (const lang of LANGS) {
		for (const section of SECTIONS) {
			it(`validates in ${lang} on ${section}`, () => {
				for (const state of [
					{ ...initialState(), section },
					{ ...searched, section }
				]) {
					const screen = buildScreen(state, strings(lang, SERVICE.name), SERVICE, lang);
					// The schema the host checks every published screen against.
					expect(appScreenSchema.safeParse({ screenId: 'browse', root: screen }).success).toBe(
						true
					);
				}
			});
		}
	}

	it('only hands https links on the service to the phone', () => {
		const host = new URL(SERVICE.home).hostname;
		for (const section of SECTIONS) {
			const screen = buildScreen(
				{ ...searched, section },
				strings('en', SERVICE.name),
				SERVICE,
				'en'
			);
			for (const link of phoneLinks(screen)) {
				const url = new URL(link);
				expect(url.protocol).toBe('https:');
				expect(url.hostname).toBe(host);
			}
		}
	});

	it('opens the start page and every shortcut from the watch section', () => {
		const screen = buildScreen(initialState(), strings('en', SERVICE.name), SERVICE, 'en');
		expect(phoneLinks(screen)).toEqual([SERVICE.home, ...SERVICE.shortcuts.map((s) => s.url)]);
	});

	it('offers the last search again and older ones as shortcuts', () => {
		const screen = buildScreen(searched, strings('en', SERVICE.name), SERVICE, 'en');
		expect(phoneLinks(screen)).toEqual([
			SERVICE.searchUrl('stranger things'),
			SERVICE.searchUrl('dune')
		]);
		expect(texts(screen)).toContain('Sent the results for "stranger things" to your phone.');
	});

	it('asks for a press when a search did not go out on its own', () => {
		const s = strings('en', SERVICE.name);
		const screen = buildScreen({ ...searched, lastSent: false }, s, SERVICE, 'en');
		expect(texts(screen)).toContain(s.searchReady('stranger things'));
		expect(texts(screen)).not.toContain(s.searchSent('stranger things'));
		expect(nodes(screen)).toContainEqual(
			expect.objectContaining({ type: 'button', label: s.sendToPhone })
		);
	});

	it('explains search before the first one', () => {
		const screen = buildScreen(
			{ ...initialState(), section: 'search' },
			strings('de', SERVICE.name),
			SERVICE,
			'de'
		);
		expect(phoneLinks(screen)).toEqual([]);
		expect(texts(screen)).toContain(strings('de', SERVICE.name).searchIntro);
	});

	it('marks the open section in the sidebar', () => {
		const screen = buildScreen(
			{ ...initialState(), section: 'about' },
			strings('en', SERVICE.name),
			SERVICE,
			'en'
		);
		const selected = nodes(screen).filter((node) => node.type === 'button' && node.selected);
		expect(selected).toHaveLength(1);
		expect(selected[0]).toMatchObject({ onSelect: 'nav:about' });
	});
});

describe('search input', () => {
	it('trims and collapses whitespace', () => {
		expect(normalizeQuery('  the   crown \n')).toBe('the crown');
	});

	it('ignores empty and non-text values', () => {
		expect(normalizeQuery('   ')).toBeUndefined();
		expect(normalizeQuery(true)).toBeUndefined();
		expect(normalizeQuery(undefined)).toBeUndefined();
	});

	it('caps the length', () => {
		expect(normalizeQuery('a'.repeat(1000))).toHaveLength(MAX_QUERY_LENGTH);
	});

	it('encodes the query into the search link', () => {
		const url = new URL(SERVICE.searchUrl('Tom & Jerry?'));
		expect([...url.searchParams.values()]).toContain('Tom & Jerry?');
	});
});

describe('recent searches', () => {
	it('puts the newest first without case duplicates', () => {
		expect(addRecent(['Dune', 'Up'], 'dune')).toEqual(['dune', 'Up']);
	});

	it('keeps only the last few', () => {
		let recent: string[] = [];
		for (let i = 0; i < 10; i++) recent = addRecent(recent, `q${i}`);
		expect(recent).toHaveLength(MAX_RECENT);
		expect(recent[0]).toBe('q9');
	});
});
