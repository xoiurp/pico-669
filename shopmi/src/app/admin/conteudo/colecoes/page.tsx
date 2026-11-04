"use client";

import CollectionEditor from "@/components/admin/content/CollectionEditor";
import AdminContentShell from "@/components/admin/content/AdminContentShell";

export default function AdminCollectionsContentPage() {
  return (
    <AdminContentShell current="colecoes">
      <CollectionEditor />
    </AdminContentShell>
  );
}
