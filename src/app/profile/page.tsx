"use client";

import { CUSTOMER_NAV } from "@/app/dashboard/page";
import { ProfilePortalView } from "@/components/profile/ProfilePortalView";

export default function ProfilePage() {
  return (
    <ProfilePortalView
      allowedRoles={["CUSTOMER", "MANAGER", "ADMIN"]}
      roleLabel="Customer Portal"
      navItems={CUSTOMER_NAV}
    />
  );
}
