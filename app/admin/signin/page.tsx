"use client";

import dynamic from "next/dynamic";
import { AdminSignInSkeleton } from "./AdminSignInSkeleton";

const AdminSignInClient = dynamic(() => import("./AdminSignInClient"), {
  ssr: false,
  loading: () => <AdminSignInSkeleton />,
});

export default function AdminSignInPage() {
  return <AdminSignInClient />;
}
