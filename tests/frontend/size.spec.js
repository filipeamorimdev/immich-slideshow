const { test, expect } = require('@playwright/test');
const { open, expectShown, calls } = require('./helpers');

// In the harness, a preview is 1440×1080 and the full photo a third larger. The tile
// is about 720 pixels wide, so a preview is only drawn larger than it is when
// `previewscale` shrinks it, or on a screen with more pixels than CSS pixels.
const signed = async (page, size) => (await calls(page)).signed.filter((path) => path.endsWith(`/${size}`));

test('the tile loads the preview by default, and never the full photo', async ({ page }) => {
  await open(page, 'album=lisbon&shuffle=0&previewscale=0.3');
  await expectShown(page, 'lisbon-0 preview');
  expect(await signed(page, 'fullsize')).toEqual([]);
});

test.describe('full size', () => {
  test('loads the full photo, and not the preview', async ({ page }) => {
    await open(page, 'album=lisbon&shuffle=0&image_size=fullsize');
    await expectShown(page, 'lisbon-0 fullsize');
    expect(await signed(page, 'preview')).toEqual([]);
  });

  test('shows the preview when the full photo fails', async ({ page }) => {
    await open(page, 'album=lisbon&shuffle=0&image_size=fullsize&nofull=1');
    await expectShown(page, 'lisbon-0 preview');
  });
});

test.describe('match the screen', () => {
  test('keeps a preview that is large enough', async ({ page }) => {
    await open(page, 'album=lisbon&shuffle=0&image_size=auto');
    await expectShown(page, 'lisbon-0 preview');
    expect(await signed(page, 'fullsize')).toEqual([]);
  });

  test('loads the full photo where the preview would be drawn larger', async ({ page }) => {
    await open(page, 'album=lisbon&shuffle=0&image_size=auto&previewscale=0.3');
    await expectShown(page, 'lisbon-0 fullsize');
  });

  test('keeps the preview when the full photo fails', async ({ page }) => {
    await open(page, 'album=lisbon&shuffle=0&image_size=auto&previewscale=0.3&nofull=1');
    await expectShown(page, 'lisbon-0 preview');
  });

  test('an unknown size is the preview', async ({ page }) => {
    await open(page, 'album=lisbon&shuffle=0&image_size=huge&previewscale=0.3');
    await expectShown(page, 'lisbon-0 preview');
    expect(await signed(page, 'fullsize')).toEqual([]);
  });
});

test.describe('on a screen with three pixels to each CSS pixel', () => {
  test.use({ deviceScaleFactor: 3 });

  test('match the screen counts the screen’s own pixels', async ({ page }) => {
    await open(page, 'album=lisbon&shuffle=0&image_size=auto');
    await expectShown(page, 'lisbon-0 fullsize');
  });

  test('the preview is still the default', async ({ page }) => {
    await open(page, 'album=lisbon&shuffle=0');
    await expectShown(page, 'lisbon-0 preview');
  });
});
