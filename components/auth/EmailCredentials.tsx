import Link from "next/link";
import { useFormContext } from "react-hook-form";
import type { SigninFormValues } from "@/lib/validations/auth";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

export function EmailCredentials({ registering = false, disabled }: { registering?: boolean; disabled: boolean }) {
  const { control } = useFormContext<SigninFormValues>();
  return (
    <>
      <FormField control={control} name="email" render={({ field }) => (
        <FormItem>
          <FormLabel>Email address</FormLabel>
          <FormControl>
            <Input type="email" autoComplete="email" placeholder="you@example.com" disabled={disabled} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )} />
      <FormField control={control} name="password" render={({ field }) => (
        <FormItem>
          <div className="flex items-center justify-between">
            <FormLabel>Password</FormLabel>
            {!registering && <Link href="/forgot-password" className="text-xs">Forgot password?</Link>}
          </div>
          <FormControl>
            <PasswordInput autoComplete={registering ? "new-password" : "current-password"}
              placeholder="••••••••" disabled={disabled} {...field} />
          </FormControl>
          {registering && <FormDescription>At least 8 characters, including a letter and a number.</FormDescription>}
          <FormMessage />
        </FormItem>
      )} />
    </>
  );
}
