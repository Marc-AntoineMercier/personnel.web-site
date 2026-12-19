import type { ParentProps } from 'solid-js';
import { HydrationScript } from '@solidjs/web';
import { DEFAULT_THEME, themeBootScript, themeCss } from '@/contexts/theme';

export default function Document(props: ParentProps) {
  return (
    <html lang="fr" data-theme={DEFAULT_THEME}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href={`${import.meta.env.BASE_URL}favicon.ico`} />
        <title>Personal website</title>
        <style>{themeCss()}</style>
        <script>{themeBootScript()}</script>
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
