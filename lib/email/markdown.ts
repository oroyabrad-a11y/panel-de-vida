// Conversor mínimo de markdown a HTML para el correo (títulos, listas, negritas, enlaces, párrafos).
function escapar(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function enLinea(s: string) {
  return escapar(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" style="color:#111">$1</a>');
}

export function markdownAHtml(md: string): string {
  const out: string[] = [];
  let lista: "ul" | "ol" | null = null;
  const cerrar = () => {
    if (lista) out.push(`</${lista}>`);
    lista = null;
  };
  for (const raw of md.split(/\r?\n/)) {
    const linea = raw.trimEnd();
    let m: RegExpMatchArray | null;
    if (!linea.trim()) {
      cerrar();
    } else if ((m = linea.match(/^(#{1,3})\s+(.*)$/))) {
      cerrar();
      const n = m[1].length + 1;
      out.push(`<h${n} style="margin:20px 0 8px;font-size:${n === 2 ? 18 : 15}px">${enLinea(m[2])}</h${n}>`);
    } else if ((m = linea.match(/^\s*[-*]\s+(.*)$/))) {
      if (lista !== "ul") {
        cerrar();
        out.push('<ul style="margin:0 0 8px;padding-left:20px">');
        lista = "ul";
      }
      out.push(`<li style="margin:4px 0">${enLinea(m[1])}</li>`);
    } else if ((m = linea.match(/^\s*\d+[.)]\s+(.*)$/))) {
      if (lista !== "ol") {
        cerrar();
        out.push('<ol style="margin:0 0 8px;padding-left:20px">');
        lista = "ol";
      }
      out.push(`<li style="margin:4px 0">${enLinea(m[1])}</li>`);
    } else {
      cerrar();
      out.push(`<p style="margin:0 0 8px">${enLinea(linea)}</p>`);
    }
  }
  cerrar();
  return out.join("\n");
}
