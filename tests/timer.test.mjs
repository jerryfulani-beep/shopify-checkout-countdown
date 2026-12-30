import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  durationInSeconds,
  secondsUntil,
  formatTime,
} from '../extensions/checkout-countdown-timer/src/timer.js';

test('defaults to 10 minutes for missing or invalid settings', () => {
  for (const minutes of [undefined, null, '', 0, -1, 1.5, 100, 'abc', true]) {
    assert.equal(durationInSeconds(minutes), 600);
  }
});

test('accepts merchant-configured whole minutes from 1 to 99', () => {
  assert.equal(durationInSeconds(1), 60);
  assert.equal(durationInSeconds('15'), 900);
  assert.equal(durationInSeconds(99), 5940);
});

test('formats MM:SS with leading zeros', () => {
  for (const [seconds, expected] of [
    [600, '10:00'], [599, '09:59'], [60, '01:00'], [9, '00:09'], [0, '00:00']
  ]) assert.equal(formatTime(seconds), expected);
});

test('uses elapsed time and clamps to zero even if a tick is delayed', () => {
  const deadline = 600_000;
  assert.equal(secondsUntil(deadline, 0), 600);
  assert.equal(secondsUntil(deadline, 1000), 599);
  assert.equal(secondsUntil(deadline, 7_800), 593);
  assert.equal(secondsUntil(deadline, 599_999), 1);
  assert.equal(secondsUntil(deadline, 600_000), 0);
  assert.equal(secondsUntil(deadline, 800_000), 0);
});

test('a new mount computes a fresh deadline', () => {
  const duration = durationInSeconds();
  const mount = 500;
  const firstDeadline = mount + duration * 1000;
  assert.equal(secondsUntil(firstDeadline, mount + 60_000), 540);
  const refresh = mount + 60_000;
  const nextDeadline = refresh + duration * 1000;
  assert.equal(secondsUntil(nextDeadline, refresh), 600);
});

test('both locale files contain the exact required message and interpolation', () => {
  const loadLocale = (file) => JSON.parse(readFileSync(
    new URL('../extensions/checkout-countdown-timer/locales/' + file, import.meta.url)
  ));
  assert.deepEqual(loadLocale('en.default.json'), {
    countdown: 'Complete your order in {{time}}',
    expired: 'Time’s up, but you can still complete your order.',
  });
  assert.deepEqual(loadLocale('es.json'), {
    countdown: 'Completa tu pedido en {{time}}',
    expired: 'Se acabó el tiempo, pero aún puedes completar tu pedido.',
  });
});
