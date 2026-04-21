"use client";

import dynamic from "next/dynamic";
import { SignInSkeleton } from "./SignInSkeleton";
import { PitchClosed } from "@/components/PitchClosed";

const SignInClient = dynamic(() => import("./SignInClient"), {
  ssr: false,
  loading: () => <SignInSkeleton />,
});

export default function SignInPage() {
  if (process.env.NEXT_PUBLIC_PITCH_CLOSED === "true") {
    return <PitchClosed />;
  }

  return <SignInClient />;
}
