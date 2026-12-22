"use client";

import { ADMIN_NAV } from "@/app/admin/page";
import { ProfilePortalView } from "@/components/profile/ProfilePortalView";

export default function AdminProfilePage() {
  return (
    <ProfilePortalView
      allowedRoles={["ADMIN"]}
      roleLabel="Platform Admin"
      navItems={ADMIN_NAV}
    />
  );
}
