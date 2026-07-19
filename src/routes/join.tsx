import { createFileRoute } from "@tanstack/react-router";
import { JoinPage } from "@/components/features/auth/join-page";

type JoinSearch = {
  invite?: string;
  code?: string;
};

export const Route = createFileRoute("/join")({
  validateSearch: (search: Record<string, unknown>): JoinSearch => ({
    invite: typeof search.invite === "string" ? search.invite : undefined,
    code: typeof search.code === "string" ? search.code : undefined,
  }),
  component: Join,
});

function Join() {
  const { invite, code } = Route.useSearch();
  return <JoinPage invite={invite} code={code} />;
}
