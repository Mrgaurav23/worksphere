"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Mail, UserRound, CheckCircle2 } from "lucide-react";

import Input from "@/components/ui/input";
import PasswordInput from "@/components/ui/password-input";
import Button from "@/components/ui/button";
import FormField from "@/components/ui/form-field";

import { registerUser } from "@/services/auth/auth.service";
import { getApiErrorMessage } from "@/lib/api-error";

import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/auth.schema";

export default function RegisterForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      // Confirm password is only for frontend validation.
      // Backend receives only name, email and password.
      await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      setIsRegistered(true);
    } catch (error) {
      setApiError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Registration success state
  if (isRegistered) {
    return (
      <div className="py-5 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-green-500/30 bg-green-500/10 text-green-400">
          <CheckCircle2 size={32} />
        </div>

        <h1 className="text-2xl font-bold">
          Account Created!
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#94A3B8]">
          Your WorkSphere account has been created successfully.
          You can now sign in to continue.
        </p>

        <Link href="/login" className="mt-7 block">
          <Button fullWidth>
            Go to Sign In
            <ArrowRight size={17} />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Heading */}
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          Create Your Account
        </h1>

        <p className="mt-2 text-sm text-[#94A3B8]">
          Join WorkSphere and organize your work smarter.
        </p>
      </div>

      {/* API Error */}
      {apiError && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        >
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        {/* Full Name */}
        <FormField
          label="Full Name"
          htmlFor="name"
          required
          error={errors.name?.message}
        >
          <div className="relative">
            <UserRound
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />

            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              {...register("name")}
              error={!!errors.name}
              className="h-11 border-[#263B53] bg-[#101F32] pl-10 focus:border-[#0D8BFF]"
            />
          </div>
        </FormField>

        {/* Email */}
        <FormField
          label="Email Address"
          htmlFor="email"
          required
          error={errors.email?.message}
        >
          <div className="relative">
            <Mail
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />

            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              {...register("email")}
              error={!!errors.email}
              className="h-11 border-[#263B53] bg-[#101F32] pl-10 focus:border-[#0D8BFF]"
            />
          </div>
        </FormField>

        {/* Password */}
        <FormField
          label="Password"
          htmlFor="password"
          required
          error={errors.password?.message}
        >
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="Create a password"
            {...register("password")}
            error={!!errors.password}
            className="h-11 border-[#263B53] bg-[#101F32] focus:border-[#0D8BFF]"
          />
        </FormField>

        {/* Confirm Password */}
        <FormField
          label="Confirm Password"
          htmlFor="confirmPassword"
          required
          error={errors.confirmPassword?.message}
        >
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Confirm your password"
            {...register("confirmPassword")}
            error={!!errors.confirmPassword}
            className="h-11 border-[#263B53] bg-[#101F32] focus:border-[#0D8BFF]"
          />
        </FormField>

        {/* Submit */}
        <Button
          type="submit"
          fullWidth
          isLoading={isSubmitting}
          className="mt-2 h-12"
        >
          Create Account
          {!isSubmitting && <ArrowRight size={17} />}
        </Button>
      </form>

      {/* Login Link */}
      <div className="mt-6 border-t border-[#26364B] pt-5 text-center text-sm text-[#94A3B8]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#16C7E8] transition hover:text-[#0D8BFF]"
        >
          Sign in
        </Link>
      </div>
    </>
  );
}
