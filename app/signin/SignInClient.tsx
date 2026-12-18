"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

import { useLoginMutation } from "@/lib/redux/features/auth/authApiSlice";
import { apiSlice } from "@/lib/redux/api/apiSlice";
import { signinSchema, type SigninFormValues } from "@/lib/validations/auth";
import { getErrorMessage, isEmailVerificationRequiredError } from "@/lib/utils/error";
import { useAuth } from "@/lib/hooks/useAuth";

import { Form } from "@/components/ui/form";
import { AccessMethods, AccessSubmit, PlayerAccess } from "@/components/auth/PlayerAccess";
import { EmailCredentials } from "@/components/auth/EmailCredentials";
import { RouteGuard } from "@/components/auth/RouteGuard";

import { SignInSkeleton } from "./SignInSkeleton";

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const { setTokens } = useAuth();
  const [login, { isLoading }] = useLoginMutation();

  const form = useForm<SigninFormValues>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: SigninFormValues) => {
    try {
      const result = await login({
        email: data.email,
        password: data.password,
      }).unwrap();

      if (result.accessToken) {
        setTokens(result.accessToken);
      }

      toast.success("Welcome back!", {
        description: "You have successfully signed in.",
      });

      // Only honor same-origin relative redirects (blocks //evil.com and absolute URLs).
      const rawRedirect = searchParams.get("redirect");
      const redirectUrl =
        rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
          ? rawRedirect
          : "/dashboard";
      router.push(redirectUrl);

      queueMicrotask(() => {
        dispatch(apiSlice.util.invalidateTags(["User", "Leagues"]));
      });
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Sign in failed. Please check your credentials.");

      if (isEmailVerificationRequiredError(errorMessage)) {
        toast.info("Verify your email", {
          description: "Enter the code we sent you, or resend a new one.",
        });
        router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
        return;
      }

      toast.error("Sign In Failed", {
        description: errorMessage,
      });
    }
  };

  return (
    <RouteGuard requireGuest>
      <PlayerAccess mode="signin">
        <AccessMethods mode="signin" busy={isLoading} />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <EmailCredentials disabled={isLoading} />
            <AccessSubmit mode="signin" busy={isLoading} />
          </form>
        </Form>
      </PlayerAccess>
    </RouteGuard>
  );
}

export default function SignInClient() {
  return (
    <Suspense fallback={<SignInSkeleton />}>
      <SignInContent />
    </Suspense>
  );
}
