"use client";

import PagesEditor from "@/components/admin/content/PagesEditor";
import AdminContentShell from "@/components/admin/content/AdminContentShell";

export default function AdminPagesContentPage() {
  return (
    <AdminContentShell current="paginas">
      <PagesEditor />
    </AdminContentShell>
  );
}
