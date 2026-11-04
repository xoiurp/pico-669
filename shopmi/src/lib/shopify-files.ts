/**
 * Upload para a Shopify Files (Admin API): stagedUploadsCreate → POST no bucket
 * → fileCreate → espera o processamento e devolve a URL do CDN.
 * Precisa do escopo write_files no token SHOPIFY_ADMIN_API_TOKEN.
 */
const DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const TOKEN = process.env.SHOPIFY_ADMIN_API_TOKEN;
const API = `https://${DOMAIN}/admin/api/2024-10/graphql.json`;

async function gql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  if (!DOMAIN || !TOKEN) throw new Error("Shopify Admin API não configurada");
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": TOKEN },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0].message);
  return json.data as T;
}

type Staged = {
  stagedUploadsCreate: {
    stagedTargets: { url: string; resourceUrl: string; parameters: { name: string; value: string }[] }[];
    userErrors: { message: string }[];
  };
};
type Created = {
  fileCreate: { files: { id: string }[]; userErrors: { message: string }[] };
};
type FileNode = {
  node: {
    fileStatus: "UPLOADED" | "PROCESSING" | "READY" | "FAILED";
    image?: { url: string; width: number; height: number } | null;
    sources?: { url: string; mimeType: string }[] | null;
    preview?: { image?: { url: string } | null } | null;
  } | null;
};

export interface UploadedFile {
  id: string;
  kind: "image" | "video";
  /** vazia enquanto a Shopify ainda processa (consulte getFile(id) depois) */
  url: string;
  width?: number;
  height?: number;
  /** só vídeo: poster gerado pela Shopify */
  poster?: string;
}

export async function uploadFile(file: File, alt = ""): Promise<UploadedFile> {
  const kind = file.type.startsWith("video/") ? "video" : "image";

  const staged = await gql<Staged>(
    `mutation($input: [StagedUploadInput!]!) {
      stagedUploadsCreate(input: $input) {
        stagedTargets { url resourceUrl parameters { name value } }
        userErrors { message }
      }
    }`,
    {
      input: [
        {
          filename: file.name,
          mimeType: file.type,
          resource: kind === "video" ? "VIDEO" : "IMAGE",
          fileSize: String(file.size),
          httpMethod: "POST",
        },
      ],
    },
  );
  const err = staged.stagedUploadsCreate.userErrors[0];
  if (err) throw new Error(err.message);
  const target = staged.stagedUploadsCreate.stagedTargets[0];

  const form = new FormData();
  target.parameters.forEach((p) => form.append(p.name, p.value));
  form.append("file", file);
  const put = await fetch(target.url, { method: "POST", body: form });
  if (!put.ok) throw new Error(`Bucket recusou o arquivo (${put.status})`);

  const created = await gql<Created>(
    `mutation($files: [FileCreateInput!]!) {
      fileCreate(files: $files) { files { id } userErrors { message } }
    }`,
    { files: [{ originalSource: target.resourceUrl, contentType: kind.toUpperCase(), alt }] },
  );
  const cerr = created.fileCreate.userErrors[0];
  if (cerr) throw new Error(cerr.message);
  const id = created.fileCreate.files[0].id;

  // ponytail: polling simples (até ~30s); vídeo grande pode demorar mais — aí
  // devolve url vazia e o admin consulta getFile(id) depois.
  for (let i = 0; i < 15; i++) {
    const f = await getFile(id);
    if (f.status === "READY" && f.url) return { id, kind, ...f };
    if (f.status === "FAILED") throw new Error("A Shopify não conseguiu processar o arquivo");
    await new Promise((r) => setTimeout(r, 2000));
  }
  return { id, kind, url: "" };
}

export async function getFile(id: string) {
  const { node } = await gql<FileNode>(
    `query($id: ID!) {
      node(id: $id) {
        ... on MediaImage { fileStatus image { url width height } }
        ... on Video { fileStatus sources { url mimeType } preview { image { url } } }
      }
    }`,
    { id },
  );
  if (!node) throw new Error("Arquivo não encontrado");
  const mp4 = node.sources?.find((s) => s.mimeType === "video/mp4") ?? node.sources?.[0];
  return {
    status: node.fileStatus,
    url: node.image?.url ?? mp4?.url ?? "",
    width: node.image?.width,
    height: node.image?.height,
    poster: node.preview?.image?.url ?? undefined,
  };
}
