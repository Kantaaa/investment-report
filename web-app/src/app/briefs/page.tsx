export const dynamic = "force-static";

import { AppShell } from "@/components/layout/app-shell";
import { BriefsClient } from "@/components/briefs/briefs-client";

export default function BriefsPage() {
  return <AppShell><BriefsClient /></AppShell>;
}
