import type { Localized } from '@/services/localized';

export type ProfileChannel = {
  readonly label: Localized<string>;
  readonly href: string;
};

export type ProfileDefinition = {
  readonly name: string;
  readonly roles: Localized<readonly string[]>;
  readonly headline: Localized<string>;
  readonly bio: Localized<readonly string[]>;
  readonly quote?: Localized<string>;
  readonly availability: {
    readonly open: boolean;
    readonly label: Localized<string>;
  };
  readonly careerStart: string;
  readonly contact: {
    readonly email: string;
    readonly channels: readonly ProfileChannel[];
  };
};

export type Profile = {
  readonly name: string;
  readonly roles: readonly string[];
  readonly headline: string;
  readonly bio: readonly string[];
  readonly quote?: string;
  readonly availability: {
    readonly open: boolean;
    readonly label: string;
  };
  readonly careerStart: string;
  readonly contact: {
    readonly email: string;
    readonly channels: readonly {
      readonly label: string;
      readonly href: string;
    }[];
  };
};

export type SiteStats = {
  readonly projects: number;
  readonly yearsOfPractice: number;
  readonly skillsLearning: number;
};
