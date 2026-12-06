import { describe, expect, it } from 'vitest';
import { Setting } from 'obsidian-test-mocks/obsidian';
import {
	PRO_BRAT_CTA_TEXT,
	PRO_GO_BASE_URL,
	PRO_MONTHLY_CHECKOUT_URL,
	PRO_SPONSOR_CHECKOUT_URL,
	PRO_VALUE_ACTIVATE_NOTE,
	PRO_VALUE_COMPARE_CTA_TEXT,
	PRO_VALUE_CTA_ARIA_LABEL,
	PRO_VALUE_CTA_TEXT,
	PRO_VALUE_HEADLINE,
	PRO_VALUE_MONTHLY_CTA_ARIA_LABEL,
	PRO_VALUE_MONTHLY_CTA_TEXT,
	proValueCardSettingItem,
	renderProValueCard,
} from '../src/license/pro-value-card';
import manifest from '../manifest.json';

describe('pro-value-card CRO', () => {
	it('exports the updated $29 lifetime and $9/mo monthly headline, CTAs, and checkout invariants', () => {
		expect(PRO_VALUE_HEADLINE).toBe('One $29 payment unlocks lifetime Pro across 278+ NoteMods plugins');
		expect(PRO_VALUE_CTA_TEXT).toBe('Unlock lifetime Pro ($29 once)');
		expect(PRO_VALUE_MONTHLY_CTA_TEXT).toBe('Subscribe monthly ($9/mo, cancel anytime)');
		expect(PRO_BRAT_CTA_TEXT).toBe('Install 141+ Bases and MCP plugins via BRAT');
		expect(PRO_SPONSOR_CHECKOUT_URL).toBe(
			'https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690565&frequency=one-time',
		);
		expect(PRO_MONTHLY_CHECKOUT_URL).toBe(
			'https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690564&frequency=recurring',
		);
		expect(PRO_GO_BASE_URL).toBe('https://notemods.com/pro/go');
	});

	it('renders primary $29 CTA and secondary $9/mo CTA with accessible aria-labels, proFeatures, /pro/go link, and activation note', () => {
		const container = document.createElement('div');
		const card = renderProValueCard(container, {
			pluginId: manifest.id,
			surface: 'settings',
			proFeatures: ['Feature one', 'Feature two', 'Feature three'],
		});

		const primaryCta = card.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta-primary');
		expect(primaryCta?.textContent).toBe('Unlock lifetime Pro ($29 once)');
		expect(primaryCta?.getAttribute('href')).toBe(PRO_SPONSOR_CHECKOUT_URL);
		expect(primaryCta?.getAttribute('href')).toContain('tier_id=690565');
		expect(primaryCta?.getAttribute('aria-label')).toBe(PRO_VALUE_CTA_ARIA_LABEL);

		const monthlyCta = card.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta-monthly');
		expect(monthlyCta?.textContent).toBe(PRO_VALUE_MONTHLY_CTA_TEXT);
		expect(monthlyCta?.getAttribute('href')).toBe(PRO_MONTHLY_CHECKOUT_URL);
		expect(monthlyCta?.getAttribute('href')).toContain('tier_id=690564');
		expect(monthlyCta?.getAttribute('aria-label')).toBe(PRO_VALUE_MONTHLY_CTA_ARIA_LABEL);

		const compareLink = card.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta');
		expect(compareLink?.textContent).toBe(PRO_VALUE_COMPARE_CTA_TEXT);
		expect(compareLink?.getAttribute('href')).toBe(`https://notemods.com/pro/go?p=${manifest.id}&s=settings`);

		const featureItems = [...card.querySelectorAll('ul.pf-pro-value-card-features li')].map((el) => el.textContent);
		expect(featureItems).toEqual(['Feature one', 'Feature two', 'Feature three']);

		const activateNote = card.querySelector('p.pf-pro-value-card-activate');
		expect(activateNote?.textContent).toBe(PRO_VALUE_ACTIVATE_NOTE);
	});

	it('omits the proFeatures list when no features are passed', () => {
		const container = document.createElement('div');
		const card = renderProValueCard(container, { pluginId: manifest.id });
		expect(card.querySelector('ul.pf-pro-value-card-features')).toBeNull();
	});

	it('renders both $29 lifetime and $9/mo monthly CTAs with aria-labels via proValueCardSettingItem', () => {
		const host = document.createElement('div');
		const setting = new Setting(host);
		const item = proValueCardSettingItem({
			pluginId: manifest.id,
			surface: 'settings',
			proFeatures: ['Bullet A', 'Bullet B', 'Bullet C'],
		});
		item.render?.(setting as never);

		const primaryCta = setting.controlEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta-primary');
		expect(primaryCta?.getAttribute('href')).toBe(PRO_SPONSOR_CHECKOUT_URL);
		expect(primaryCta?.getAttribute('href')).toContain('tier_id=690565');
		expect(primaryCta?.textContent).toBe(PRO_VALUE_CTA_TEXT);
		expect(primaryCta?.getAttribute('aria-label')).toBe(PRO_VALUE_CTA_ARIA_LABEL);

		const monthlyCta = setting.controlEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta-monthly');
		expect(monthlyCta?.getAttribute('href')).toBe(PRO_MONTHLY_CHECKOUT_URL);
		expect(monthlyCta?.getAttribute('href')).toContain('tier_id=690564');
		expect(monthlyCta?.textContent).toBe(PRO_VALUE_MONTHLY_CTA_TEXT);
		expect(monthlyCta?.getAttribute('aria-label')).toBe(PRO_VALUE_MONTHLY_CTA_ARIA_LABEL);

		const compareLink = setting.controlEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta');
		expect(compareLink?.getAttribute('href')).toBe(`https://notemods.com/pro/go?p=${manifest.id}&s=settings`);
		expect(compareLink?.textContent).toBe('Compare all 278+ Pro plugins');

		const bullets = [...setting.descEl.querySelectorAll('ul.pf-pro-value-card-features li')].map((el) => el.textContent);
		expect(bullets).toEqual(['Bullet A', 'Bullet B', 'Bullet C']);

		const activateNote = setting.descEl.querySelector('p.pf-pro-value-card-activate');
		expect(activateNote?.textContent).toBe(
			'Activate instantly with GitHub sign-in below after sponsoring. No license keys to copy.',
		);
	});
});
