import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Wrapper navigasi locale-aware. Pakai Link/redirect/useRouter ini, BUKAN dari "next/link".
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
