import { deviceScale, isTabletSize } from '../scale';

test('ordinary phones are left alone, in either orientation', () => {
  for (const [w, h] of [[360, 640], [390, 844], [844, 390], [430, 932]] as const) {
    expect(deviceScale(w, h)).toBe(1);
    expect(isTabletSize(w, h)).toBe(false);
  }
});

test('small phones shrink and tablets grow, within limits', () => {
  expect(deviceScale(320, 568)).toBeLessThan(1);
  expect(deviceScale(600, 960)).toBeGreaterThan(1);
  expect(deviceScale(1180, 820)).toBeGreaterThan(deviceScale(600, 960));
  expect(deviceScale(2000, 2000)).toBe(1.5);
});
