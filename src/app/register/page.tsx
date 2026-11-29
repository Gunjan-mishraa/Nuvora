import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Get started",
  description: "Create your Nuvora account and start designing.",
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
