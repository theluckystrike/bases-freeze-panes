import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from 'obsidian-test-mocks/obsidian';
import { countSavedChoices, formatFreezeDiagnostics } from '../src/diagnostics';
import BasesFreezePanesPlugin from '../src/main';
import { DEFAULT_SETTINGS, type FreezeSettings } from '../src/scope';
import manifest from '../manifest.json';

afterEach(() => {
	vi.restoreAllMocks();
});

describe('countSavedChoices', () => {
	it('returns zeros when no files have saved choices', () => {
		expect(countSavedChoices(DEFAULT_SETTINGS)).toEqual({ files: 0, views: 0 });
	});

	it('counts file-level choices separately from view-level choices', () => {
		const settings: FreezeSettings = {
			...DEFAULT_SETTINGS,
			files: {
				'a.base': { off: true },
				'b.base': { columns: 2, views: { Main: { header: false }, Compact: { off: true } } },
				'c.base': { views: { Summary: { columns: 3 } } },
			},
		};
		expect(countSavedChoices(settings)).toEqual({ files: 2, views: 3 });
	});
});

describe('formatFreezeDiagnostics', () => {
	it('formats free-tier diagnostics with no active file', () => {
		const report = formatFreezeDiagnostics({
			version: '1.6.0',
			pro: false,
			columnsSupported: true,
			settings: DEFAULT_SETTINGS,
			activeFilePath: null,
			activeViewName: null,
		});
		expect(report).toContain('## Bases Freeze Panes diagnostics (v1.6.0)');
		expect(report).toContain('- Main switch: on');
		expect(report).toContain('- Pro tier: free');
		expect(report).toContain('- Column patching: supported');
		expect(report).toContain('- Markdown and Dataview tables: off');
		expect(report).toContain('- Saved choices: 0 files, 0 views');
		expect(report).toContain('- Active target: none');
		expect(report).not.toContain('- Effective freeze:');
	});

	it('reports active view effective settings under Pro and includes pinned property', () => {
		const settings: FreezeSettings = {
			...DEFAULT_SETTINGS,
			columns: 2,
			freezeLast: true,
			freezeNoteTables: true,
			pinProperty: 'status',
			files: {
				'projects.base': {
					columns: 3,
					views: {
						Roadmap: { header: false, columns: 2 },
					},
				},
			},
		};
		const report = formatFreezeDiagnostics({
			version: '1.6.0',
			pro: true,
			columnsSupported: true,
			settings,
			activeFilePath: 'projects.base',
			activeViewName: 'Roadmap',
		});
		expect(report).toContain('- Pro tier: active');
		expect(report).toContain('pin property status');
		expect(report).toContain('- Saved choices: 1 file, 1 view');
		expect(report).toContain('- Active target: projects.base > Roadmap');
		expect(report).toContain('- Effective freeze: header off, columns 2, last column on');
	});

	it('caps effective columns to 1 and hides pin property when Pro is off', () => {
		const settings: FreezeSettings = {
			...DEFAULT_SETTINGS,
			columns: 3,
			freezeLast: true,
			pinProperty: 'status',
			files: { 'notes/wide.md': { columns: 3 } },
		};
		const report = formatFreezeDiagnostics({
			version: '1.6.0',
			pro: false,
			columnsSupported: false,
			settings,
			activeFilePath: 'notes/wide.md',
			activeViewName: null,
		});
		expect(report).toContain('- Column patching: unsupported');
		expect(report).toContain('pin property none');
		expect(report).toContain('- Active target: notes/wide.md');
		expect(report).toContain('- Effective freeze: header on, columns 1, last column off');
	});
});

describe('BasesFreezePanesPlugin.copyDiagnostics', () => {
	it('writes the formatted report to the clipboard and returns it', async () => {
		const app = App.createConfigured__({ files: { 'bases/tasks.base': '' } });
		const plugin = new BasesFreezePanesPlugin(app as never, manifest as never);
		await plugin.loadSettings();
		const file = app.vault.getAbstractFileByPath('bases/tasks.base');
		vi.spyOn(app.workspace, 'getActiveFile').mockReturnValue(file as never);
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

		const report = await plugin.copyDiagnostics();
		expect(writeText).toHaveBeenCalledTimes(1);
		expect(writeText).toHaveBeenCalledWith(report);
		expect(report).toContain('- Active target: bases/tasks.base');
		expect(report).toContain(`(v${manifest.version})`);
	});

	it('still returns the report if clipboard write fails', async () => {
		const app = App.createConfigured__({ files: {} });
		const plugin = new BasesFreezePanesPlugin(app as never, manifest as never);
		await plugin.loadSettings();
		const writeText = vi.fn().mockRejectedValue(new Error('denied'));
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

		const report = await plugin.copyDiagnostics();
		expect(writeText).toHaveBeenCalledTimes(1);
		expect(report).toContain('- Active target: none');
	});
});
