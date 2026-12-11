import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dayOneResourcePage} from '../lib/workshop-day-one-page.mjs';
import {originalLoginPage} from '../lib/workshop-pages.mjs';
import {placeholderLayoutRevision} from '../lib/workshop-layout.mjs';
import {placeholderFromPage} from '../lib/workshop-placeholder.mjs';
import {loginPage, resourcePage} from '../lib/workshop-pages.mjs';
import geometry from '../lib/workshop-placeholder.generated.json' with {type: 'json'};

test('login inherits current CSS and measured geometry; internal builds reuse saved measurements', () => {
  assert.equal(loginPage.match(/<style>[\s\S]*?<\/style>/)[0], resourcePage.match(/<style>[\s\S]*?<\/style>/)[0]);
  const steps = html => (html.match(/class="step-row"/g) || []).length;
  assert.equal(steps(loginPage), steps(geometry.markup));
  if (geometry.layoutRevision === placeholderLayoutRevision) {
    assert.equal(steps(loginPage), steps(dayOneResourcePage));
  }
  assert.equal(steps(originalLoginPage), steps(resourcePage));
  assert.equal(placeholderFromPage(resourcePage, geometry.layoutRevision + 1),geometry.markup);
  assert.equal(placeholderFromPage(resourcePage + '<script>/* non-layout change */</script>'), geometry.markup);
});
test('measured geometry includes prompt words without source text or actions', () => {
  const html = geometry.markup;
  assert.ok(geometry.words > 1000);
  assert.doesNotMatch(html, /system-blueprint-creator|system-build-assistant|github.com|href=|onclick=|data-copy=|<script|<title|<form/);
  assert.match(html, /aria-hidden="true" inert/);
  assert.doesNotMatch(html.replace(/<[^>]*>/g, '').replaceAll('&nbsp;', '\u00a0'), /[^x\s/\-]/);
  assert.match(html, /--ph-cap/);
  assert.doesNotMatch(html, /ph-code-line/);
});
