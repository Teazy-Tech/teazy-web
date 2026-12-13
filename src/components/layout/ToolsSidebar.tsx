"use client";

import { useSession } from "@/store/hooks";
import { navGroups } from "./nav";
import { NavList } from "./NavList";

/** Desktop tools sidebar for the (app) area. Hidden below `md`; phones get ToolsBottomBar. */
export function ToolsSidebar() {
  const { signedIn } = useSession();
  return (
    <aside className="bg-sidebar border-sidebar-border sticky top-[61px] hidden h-[calc(100svh-61px)] w-64 shrink-0 overflow-y-auto border-r p-2 py-4 md:block print:hidden">
      <nav aria-label="Tools">
        <NavList groups={navGroups(signedIn)} />
      </nav>
    </aside>
  );
}
