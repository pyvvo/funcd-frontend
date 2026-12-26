/** A role that a person can have */
export interface IPersonRole {
  value: string;
  label: string;
  /** What it allows, said when it is chosen */
  description?: string;
}

/** A person who has access */
export interface IPerson {
  id: string;
  /** Empty when the sign-in gave none: the email takes its place */
  name: string;
  /** Left out when the one who looks may not see it */
  email?: string;
  /** The value of one of the roles */
  role?: string;
  imageSrc?: string;
  /** The one who looks: they do not change their own access */
  isYou?: boolean;
}

/** What the form of an invitation asks */
export interface IInviteValues {
  email: string;
  /** Left out when there is no role to choose */
  role?: string;
}

/** A person who was invited, and has not come yet */
export interface IPersonInvitation {
  id: string;
  email: string;
  /** The value of the role they get when they come */
  role?: string;
  expiresAt?: Date;
}

/** A person whose access was taken away, and can be given back */
export interface IRemovedPerson {
  id: string;
  name: string;
  /** Shown when they have no name */
  email?: string;
  removedAt?: Date;
}
