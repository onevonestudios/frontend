"use client";

import dynamic from "next/dynamic";
import { SignInSkeleton } from "./SignInSkeleton";

const SignInClient = dynamic(() => import("./SignInClient"), {
  ssr: false,
  loading: () => <SignInSkeleton />,
});

export default function SignInPage() {
  return <SignInClient />;
}
