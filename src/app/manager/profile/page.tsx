"use client";

import { MANAGER_NAV } from "@/app/manager/page";
import { ProfilePortalView } from "@/components/profile/ProfilePortalView";

export default function ManagerProfilePage() {
  return (
    <ProfilePortalView
      allowedRoles={["MANAGER"]}
      roleLabel="Store Manager"
      navItems={MANAGER_NAV}
    />
  );
}
