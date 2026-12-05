// Entry point of the Prime Video app: speaks the host protocol over stdin/stdout
// (see @pivi/sdk/protocol.ts). Amazon Prime Video has no public API: its catalog lives
// behind the app's private, account-gated endpoints, and every stream it
// serves is Widevine-DRM protected, which pivi's player cannot decrypt.
//
// So this app is a status screen instead of pretending: it explains what is
// missing, and is the schema-conformant place a real catalog plugs into
// (a `catalog.ts`, domains in the manifest, the `playback` feature).
import type { UiNode } from '@pivi/sdk/ui';
import { defineApp } from '@pivi/sdk/app';

const SCREEN_ID = 'browse';

function mainView(): UiNode {
	return {
		type: 'container',
		direction: 'column',
		center: true,
		panel: true,
		children: [
			{ type: 'text', value: 'Nothing to browse here yet', variant: 'headline' },
			{
				type: 'text',
				value: "Prime Video's catalog is only reachable through its own apps, behind the account.",
				variant: 'body',
				lines: 3
			},
			{
				type: 'text',
				value: "Every stream it serves is Widevine-DRM protected, which pivi's player cannot decrypt.",
				variant: 'body',
				lines: 3
			},
			{
				type: 'text',
				value: "Playback will not work here until pivi's player supports DRM.",
				variant: 'body',
				lines: 3
			}
		]
	};
}

let activated = false;

function publishScreen() {
	app.publishScreen({
		screenId: SCREEN_ID,
		root: {
			type: 'container',
			direction: 'row',
			alignStart: true,
			children: [
				{ type: 'container', direction: 'column', width: '14rem', sticky: true, children: [] },
				{ type: 'container', direction: 'column', grow: true, children: [mainView()] }
			]
		}
	});
}

const app = defineApp(() => ({
	onActivate() {
		activated = true;
		publishScreen();
	},

	// Nothing on the screen depends on the locale, but republishing is cheap.
	onLocale() {
		if (activated) publishScreen();
	}
}));
