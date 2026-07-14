import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useHousehold } from "@/hooks/use-household";
import { useHouseholdMembers, useHouseholdProfile } from "../api";
import {
  DangerZone,
  HouseholdSummaryCard,
  InviteCard,
  MemberRow,
} from "../components";

export function HouseholdPage() {
  const { household, role, isLoading: householdLoading } = useHousehold();
  const { user } = useCurrentUser();
  const { profile, isLoading: profileLoading } = useHouseholdProfile(
    household?._id,
  );
  const { members, isLoading: membersLoading } = useHouseholdMembers(
    household?._id,
  );

  const isLoading = householdLoading || profileLoading || membersLoading;
  const isOwner = role === "owner";

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 pb-24">
        <div>
          <Skeleton className="h-7 w-32" />
          <Skeleton className="mt-2 h-4 w-56" />
        </div>
        <Skeleton className="h-40 rounded-2xl" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!household || !profile) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold text-foreground">
            No household found
          </h1>
          <p className="max-w-xs text-sm text-para">
            Create or join a household to start sharing pantry data.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/app">Back to pantry</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-1"
      >
        <h1 className="text-lg font-semibold text-foreground">Household</h1>
        <p className="text-sm text-para">Manage who shares this pantry.</p>
      </motion.div>

      <HouseholdSummaryCard profile={profile} members={members} role={role} />

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Members</h2>
          <p className="text-xs text-para">{members.length} total</p>
        </div>
        <div className="flex flex-col gap-2">
          {members.map((member) => (
            <MemberRow
              key={member._id}
              member={member}
              householdId={household._id}
              isOwner={isOwner}
              isCurrentUser={member.userId === user?._id}
            />
          ))}
        </div>
      </section>

      {isOwner ? <InviteCard householdId={household._id} /> : null}

      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
        <h2 className="text-base font-semibold text-foreground">Categories</h2>
        <p className="mt-1 text-sm text-para">
          Manage pantry groups, emoji, and colors in a dedicated pass.
        </p>
        <Button className="mt-4 w-full" variant="outline" disabled>
          Manage categories
        </Button>
      </section>

      <DangerZone householdId={household._id} isOwner={isOwner} />
    </div>
  );
}
