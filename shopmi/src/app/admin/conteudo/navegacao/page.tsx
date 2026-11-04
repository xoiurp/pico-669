"use client";

import NavEditor from "@/components/admin/content/NavEditor";
import AdminContentShell from "@/components/admin/content/AdminContentShell";

export default function AdminNavContentPage() {
  return (
    <AdminContentShell current="navegacao">
      <NavEditor />
    </AdminContentShell>
  );
}
