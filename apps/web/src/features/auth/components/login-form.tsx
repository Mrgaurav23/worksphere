"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Mail, Lock } from "lucide-react";

import Input from "@/components/ui/input";
import PasswordInput from "@/components/ui/password-input";
import Button from "@/components/ui/button";
import FormField from "@/components/ui/form-field";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { loginThunk } from "@/redux/slices/authSlice";

import {
  loginSchema,
  type LoginFormValues,
} from "../schemas/auth.schema";

export default function LoginForm() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { isLoggingIn, error } = useAppSelector(
    (state) => state.auth
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await dispatch(loginThunk(values)).unwrap();
      router.replace("/dashboard");
    } catch {
      // Redux stores the API error.
    }
  };

  return (
    <>
      {/* Heading */}
      <div className="mb-7 text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome Back
        </h1>

        <p className="mt-2 text-sm text-[#94A3B8]">
          Sign in to your WorkSphere account
        </p>
      </div>

      {/* API Error */}
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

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
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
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
          <div className="relative">
            <Lock
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />

            <PasswordInput
              id="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              {...register("password")}
              error={!!errors.password}
              className="h-11 border-[#263B53] bg-[#101F32] pl-10 focus:border-[#0D8BFF]"
            />
          </div>
        </FormField>

        {/* Forgot Password */}
        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[#16C7E8] transition hover:text-[#0D8BFF]"
          >
            Forgot password?
          </Link>
        </div>

        {/* Login Button */}
        <Button
          type="submit"
          fullWidth
          isLoading={isLoggingIn}
          className="h-12 bg-[#0D8BFF] text-sm hover:bg-[#0057D9]"
        >
          Sign In
          {!isLoggingIn && <ArrowRight size={17} />}
        </Button>
      </form>

      {/* Register Link */}
      <div className="mt-7 border-t border-[#26364B] pt-6 text-center text-sm text-[#94A3B8]">
        Don't have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#16C7E8] transition hover:text-[#0D8BFF]"
        >
          Create account
        </Link>
      </div>
    </>
  );
}
