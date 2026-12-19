import { createContext, useContext, type ParentProps } from 'solid-js';
import { createCursor } from './cursor';
import type { CursorConfig, CursorContextValue } from './cursor.types';
import { Cursor } from '@/components';

export const CursorContext = createContext<CursorContextValue>();

export function useCursor(): CursorContextValue {
  const context = useContext(CursorContext);

  if (!context) throw new Error('useCursor must be used within a CursorProvider');

  return context;
}

export function CursorProvider(props: ParentProps<CursorConfig>) {
  return (
    <CursorContext value={createCursor(props)}>
      {props.children}
      <Cursor />
    </CursorContext>
  );
}
