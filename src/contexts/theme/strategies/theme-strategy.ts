export interface ThemeStrategy {
  detect(): string | undefined;

  save?(theme: string): void;

  watch?(onChange: (theme: string) => void): () => void;
}
