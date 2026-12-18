import { render } from '@solidjs/testing-library';
import { describe, expect, test } from 'vitest';

import Home from '@/routes/index';

describe('<Home />', () => {
  test('renders the heading', () => {
    const { getByRole } = render(() => <Home />);
    expect(getByRole('heading', { level: 1 })).toHaveTextContent('Hello');
  });
});
