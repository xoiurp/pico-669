"use client";

import HomeEditor from "@/components/admin/content/HomeEditor";
import AdminContentShell from "@/components/admin/content/AdminContentShell";

export default function AdminHomeContentPage() {
  return (
    <AdminContentShell current="home">
      <HomeEditor />
    </AdminContentShell>
  );
}
