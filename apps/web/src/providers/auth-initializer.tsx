"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { initializeAuth } from "@/redux/slices/authSlice";

export default function AuthInitializer() {
  const dispatch = useAppDispatch();
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (hasInitialized.current) return;

    hasInitialized.current = true;

    void dispatch(initializeAuth());
  }, [dispatch]);

  return null;
}
