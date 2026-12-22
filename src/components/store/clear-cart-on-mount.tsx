"use client";

import { useEffect, useRef } from "react";
import { clearCartAction } from "@/app/actions/cart";

export function ClearCartOnMount() {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    void clearCartAction();
  }, []);
  return null;
}
