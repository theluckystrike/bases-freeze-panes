import { effectiveFor, type FreezeSettings } from './scope';

export interface FreezeDiagnosticsInput {
	version: string;
	pro: boolean;
	columnsSupported: boolean;
	settings: FreezeSettings;
	activeFilePath: string | null;
	activeViewName: string | null;
}

/** Counts saved file-level choices and view-level choices across settings.files. */
export function countSavedChoices(settings: FreezeSettings): { files: number; views: number } {
	let files = 0;
	let views = 0;
	for (const choice of Object.values(settings.files)) {
		if (choice.off || choice.columns !== undefined) files++;
		views += Object.keys(choice.views ?? {}).length;
	}
	return { files, views };
}

/** Formats a Markdown diagnostics report of global settings, active target effective freeze state, and saved choices. */
export function formatFreezeDiagnostics(input: FreezeDiagnosticsInput): string {
	const { version, pro, columnsSupported, settings, activeFilePath, activeViewName } = input;
	const effective = effectiveFor(settings, activeFilePath, pro, activeViewName);
	const counts = countSavedChoices(settings);
	const pin = pro && settings.pinProperty ? settings.pinProperty : 'none';
	const lines = [
		`## Bases Freeze Panes diagnostics (v${version})`,
		'',
		`- Main switch: ${settings.enabled ? 'on' : 'off'}`,
		`- Pro tier: ${pro ? 'active' : 'free'}`,
		`- Column patching: ${columnsSupported ? 'supported' : 'unsupported'}`,
		`- Global defaults: header ${settings.freezeHeader ? 'on' : 'off'}, columns ${settings.columns}, last column ${settings.freezeLast ? 'on' : 'off'}, pin property ${pin}, embed height ${settings.embedHeight}px`,
		`- Markdown and Dataview tables: ${settings.freezeNoteTables ? 'on' : 'off'}`,
		`- Saved choices: ${counts.files} ${counts.files === 1 ? 'file' : 'files'}, ${counts.views} ${counts.views === 1 ? 'view' : 'views'}`,
	];
	if (activeFilePath) {
		const target = activeViewName ? `${activeFilePath} > ${activeViewName}` : activeFilePath;
		lines.push(`- Active target: ${target}`);
		lines.push(`- Effective freeze: header ${effective.header ? 'on' : 'off'}, columns ${effective.columns}, last column ${effective.last ? 'on' : 'off'}`);
	} else {
		lines.push('- Active target: none');
	}
	return `${lines.join('\n')}\n`;
}
