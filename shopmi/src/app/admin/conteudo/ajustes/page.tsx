"use client";

import SettingsEditor from "@/components/admin/content/SettingsEditor";
import AdminContentShell from "@/components/admin/content/AdminContentShell";

export default function AdminSettingsPage() {
  return (
    <AdminContentShell current="ajustes">
      <SettingsEditor />
    </AdminContentShell>
  );
}
