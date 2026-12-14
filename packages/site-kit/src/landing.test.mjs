// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { landingMarkdown } from './landing.mjs';

const base = { title: 'Tool', description: 'What it does.' };

describe('landingMarkdown', () => {
  it('walks sections and items whatever their keys are called', () => {
    const markdown = landingMarkdown(
      {
        ...base,
        hero: { heading: 'Design', continuation: 'that', emphasis: 'holds.' },
        features: { heading: 'Built', continuation: 'for review', one: { title: 'One', summary: 'First.' }, alt: 'skip me' },
        app: { title: 'The app', lede: 'Lede.', views: { heading: 'Views', body: 'Body.' } },
        install: { title: 'Install', step: { title: 'Run', beforeCommand: 'Type' } },
        notASection: { summary: 'no name, so left out' },
      },
      { tool: 'gantry', next: ['Start: /start/'] },
    );
    assert.equal(
      markdown,
      [
        '---',
        'title: "Tool"',
        'description: "What it does."',
        '---',
        '',
        '# Design that holds.',
        '',
        'What it does.',
        '',
        '## Built for review',
        '',
        '### One',
        '',
        'First.',
        '',
        '## The app',
        '',
        'Lede.',
        '',
        '### Views',
        '',
        'Body.',
        '',
        '## Install',
        '',
        '### Run',
        '',
        'Type',
        '',
        '## Next',
        '',
        '- Start: /start/',
        '- Part of UI Jig, with Airframe (https://airframe.uijig.com/) and Starboard (https://starboard.uijig.com/): https://uijig.com/',
        '',
      ].join('\n'),
    );
  });

  it('takes a firstLine/secondLine hero and its summary', () => {
    const markdown = landingMarkdown(
      { ...base, hero: { firstLine: 'Design decisions', secondLine: 'that', emphasis: 'hold.', summary: 'Hero text.' } },
      { tool: 'starboard', next: [] },
    );
    assert.match(markdown, /^# Design decisions that hold\.\n\nHero text\.\n/m);
    assert.match(markdown, /with Airframe \(https:\/\/airframe\.uijig\.com\/\) and Gantry/);
  });

  it('rejects an unknown tool', () => {
    assert.throws(() => landingMarkdown({ ...base, hero: {} }, { tool: 'uijig', next: [] }), /unknown tool/);
  });
});
