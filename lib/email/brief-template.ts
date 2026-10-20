import { markdownAHtml } from "@/lib/email/markdown";

// Plantilla HTML sencilla en blanco y negro; estilos en línea para que se vea bien en Gmail.
export function plantillaResumen(opts: { titulo: string; markdown: string; urlApp?: string }) {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${opts.titulo}</title></head>
<body style="margin:0;background:#f5f5f5;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111;line-height:1.5">
  <div style="max-width:560px;margin:0 auto;padding:24px 16px">
    <div style="background:#fff;border:1px solid #e5e5e5;border-radius:10px;padding:24px">
      <p style="margin:0 0 4px;font-size:12px;color:#737373;text-transform:uppercase;letter-spacing:.04em">Panel de Vida</p>
      <h1 style="margin:0 0 16px;font-size:20px">${opts.titulo}</h1>
      <div style="font-size:14px">${markdownAHtml(opts.markdown)}</div>
      ${opts.urlApp ? `<p style="margin:24px 0 0"><a href="${opts.urlApp}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:13px">Abrir el panel</a></p>` : ""}
    </div>
  </div>
</body></html>`;
}
