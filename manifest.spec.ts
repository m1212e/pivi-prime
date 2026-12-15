import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { appManifestSchema } from '@pivi/sdk/manifest';

// The manifest ships as an image label and the host refuses an image whose label
// doesn't validate, so a typo here is an uninstallable app.
describe('the Prime Video app manifest', () => {
	const manifest = appManifestSchema.parse(
		JSON.parse(readFileSync(new URL('./manifest.json', import.meta.url), 'utf8'))
	);

	it('validates against the schema the host uses', () => {
		expect(manifest.id).toBe('prime');
	});

	it('declares what the app actually does', () => {
		// Only `screen`: there is no catalog to browse and no playable stream,
		// so no `dashboard` and no `playback`. Links go to the phone, which
		// needs no `network` permission: the app itself reaches nothing.
		expect(manifest.features).toEqual(['screen']);
		expect(manifest.permissions).toEqual([]);
		expect(manifest.entryScreenId).toBe('browse');
	});
});
