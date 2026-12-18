import { Title } from '@solidjs/meta';
import type { RouteDefinition } from '@solidjs/router';
import { httpStatus } from '@solidjs/web';

export const route = {
  preload: () => httpStatus(404),
} satisfies RouteDefinition;

export default function NotFound() {
  return (
    <main class="p-8">
      <Title>Not Found</Title>
      <h1 class="text-3xl font-bold">Page Not Found</h1>
    </main>
  );
}
