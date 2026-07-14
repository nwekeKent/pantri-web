export type HouseholdRole = "owner" | "editor" | "viewer";

export interface HouseholdProfile {
  _id: string;
  name: string;
  ownerId: string;
  ownerName: string | null;
  ownerImage: string | null;
  createdAt: number;
  memberCount: number;
}

export interface HouseholdMember {
  _id: string;
  householdId: string;
  userId: string;
  name: string | null;
  image: string | null;
  role: HouseholdRole;
  joinedAt: number;
}

export interface GeneratedInvite {
  code: string;
  expiresAt: number;
}
