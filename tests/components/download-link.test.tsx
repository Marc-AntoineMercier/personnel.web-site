import { render } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { beforeEach, describe, expect, test } from 'vitest';

import { DownloadLink } from '@/components';
import { I18nProvider, useI18n, type I18nContextValue } from '@/contexts';
import { DOWNLOADS } from '@/services';

function setup() {
  let ctx!: I18nContextValue;

  function Capture() {
    ctx = useI18n();
    return <DownloadLink file="cv" class="extra">Mon CV</DownloadLink>;
  }

  const view = render(() => (
    <I18nProvider>
      <Capture />
    </I18nProvider>
  ));

  return { ctx, ...view };
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('DownloadLink', () => {
  test('is a link that downloads the file under its filename', () => {
    window.localStorage.setItem('locale', 'fr');
    const { getByRole } = setup();
    const link = getByRole('link', { name: 'Mon CV' });

    expect(link).toHaveAttribute('href', '/files/cv-fr.pdf');
    expect(link).toHaveAttribute('download', DOWNLOADS.cv.filename);
    expect(link).toHaveClass('extra');
    expect(link).toHaveAttribute('data-cursor', 'frame');
  });

  test('follows the language of the site', () => {
    window.localStorage.setItem('locale', 'fr');
    const { ctx, getByRole } = setup();

    ctx.setLocale('en');
    flush();

    expect(getByRole('link')).toHaveAttribute('href', '/files/cv-en.pdf');
  });
});
