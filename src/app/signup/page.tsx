import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: "Create your account", robots: { index: false } };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return <AuthPage searchParams={searchParams} mode="signup" />;
}
