"use client";

import { useRouter } from "next/navigation";

export default function AdminLogout() {
  const router = useRouter();
  async function onClick() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.refresh();
  }
  return (
    <button type="button" className="button" onClick={onClick}>
      Log out
    </button>
  );
}
