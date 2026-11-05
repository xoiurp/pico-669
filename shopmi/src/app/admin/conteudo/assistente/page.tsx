"use client";

import AssistantChat from "@/components/admin/content/AssistantChat";
import AdminContentShell from "@/components/admin/content/AdminContentShell";

export default function AdminAssistantPage() {
  return (
    <AdminContentShell current="assistente">
      <AssistantChat />
    </AdminContentShell>
  );
}
