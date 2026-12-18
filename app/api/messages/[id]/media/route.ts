import { NextResponse, type NextRequest } from "next/server";
import { apiFetchRaw } from "@/lib/api";
import { hasSession } from "@/lib/session";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasSession())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await params;
  if (!/^[\w.-]+$/.test(id)) return NextResponse.json({ error: "Mensagem inválida" }, { status: 400 });
  try {
    const upstream = await apiFetchRaw(`/api/v1/messages/${encodeURIComponent(id)}/media`);
    if (!upstream.ok) {
      return NextResponse.json({ error: upstream.status === 404 ? "Mensagem sem arquivo." : "Não foi possível baixar o arquivo." }, { status: upstream.status === 404 ? 404 : 502 });
    }
    const headers = new Headers({ "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" });
    for (const name of ["Content-Type", "Content-Length", "Content-Disposition"]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new NextResponse(upstream.body, { headers });
  } catch {
    return NextResponse.json({ error: "Não foi possível baixar o arquivo." }, { status: 502 });
  }
}
