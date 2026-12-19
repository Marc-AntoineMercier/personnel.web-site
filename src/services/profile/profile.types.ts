import type { LinkKind } from '@/services/texts';

export type ProfileChannel = {
  readonly kind: LinkKind;
  readonly href: string;
};

export type ProfileDefinition = {
  readonly name: string;
  readonly availability: {
    readonly open: boolean;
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
