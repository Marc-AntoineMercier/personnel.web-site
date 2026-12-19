import type { ParentProps } from 'solid-js';
import { HydrationScript } from '@solidjs/web';
import { DEFAULT_I18N_CONFIG } from '@/contexts/i18n';
import { DEFAULT_THEME, themeBootScript, themeCss } from '@/contexts/theme';
import { getProfile } from '@/services/profile/profile';

export default function Document(props: ParentProps) {
  return (
    <html lang={DEFAULT_I18N_CONFIG.defaultLocale} data-theme={DEFAULT_THEME}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href={`${import.meta.env.BASE_URL}favicon.ico`} />
        <title>{getProfile(DEFAULT_I18N_CONFIG.defaultLocale).name}</title>
        <style>{themeCss()}</style>
        <script>{themeBootScript()}</script>
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
