import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = process.cwd();
const docsDir = path.join(root, "docs");
const port = Number(process.env.DOCS_PORT || 8080);
const host = process.env.DOCS_HOST || "127.0.0.1";

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function inlineMarkdown(value) {
  return escapeHtml(value)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function markdownToHtml(markdown) {
  const lines = markdown.split(/\r?\n/);
  const html = [];
  let inCode = false;
  let inList = false;

  function closeList() {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  }

  for (const line of lines) {
    if (line.startsWith("```")) {
      if (inCode) {
        html.push("</code></pre>");
        inCode = false;
      } else {
        closeList();
        inCode = true;
        html.push("<pre><code>");
      }
      continue;
    }

    if (inCode) {
      html.push(`${escapeHtml(line)}\n`);
      continue;
    }

    if (!line.trim()) {
      closeList();
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      closeList();
      const level = heading[1].length;
      html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
      continue;
    }

    const item = line.match(/^\s*[-*]\s+(.+)$/);
    if (item) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${inlineMarkdown(item[1])}</li>`);
      continue;
    }

    closeList();
    html.push(`<p>${inlineMarkdown(line)}</p>`);
  }

  closeList();
  if (inCode) html.push("</code></pre>");
  return html.join("\n");
}

async function listMarkdownFiles(dir = docsDir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listMarkdownFiles(fullPath));
    } else if (entry.name.endsWith(".md")) {
      files.push(fullPath);
    }
  }

  return files.sort();
}

function toDocRoute(filePath) {
  const relative = path.relative(docsDir, filePath).replaceAll(path.sep, "/");
  if (relative === "README.md") return "/";
  return `/${relative.replace(/\.md$/, "")}`;
}

async function renderNav(activeRoute) {
  const files = await listMarkdownFiles();
  const links = files.map((file) => {
    const route = toDocRoute(file);
    const label = path.relative(docsDir, file).replaceAll(path.sep, " / ");
    const active = route === activeRoute ? ' class="active"' : "";
    return `<a${active} href="${route}">${escapeHtml(label)}</a>`;
  });
  return links.join("\n");
}

async function readDoc(routePath) {
  const cleanRoute = decodeURIComponent(routePath).replace(/^\/+/, "");
  const relative = cleanRoute ? `${cleanRoute}.md` : "README.md";
  const filePath = path.normalize(path.join(docsDir, relative));

  if (!filePath.startsWith(docsDir) || !filePath.endsWith(".md")) {
    const error = new Error("Invalid documentation path");
    error.statusCode = 403;
    throw error;
  }

  return {
    filePath,
    markdown: await fs.readFile(filePath, "utf8")
  };
}

function page(title, nav, body) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <style>
      :root { color-scheme: light dark; --bg: #f6f7f9; --text: #151922; --muted: #5f6977; --line: #d8dde6; --panel: #ffffff; --accent: #0b8f43; }
      @media (prefers-color-scheme: dark) { :root { --bg: #0b0d10; --text: #eef2f7; --muted: #a7b0bd; --line: #2b3038; --panel: #14181f; --accent: #1db954; } }
      * { box-sizing: border-box; }
      body { margin: 0; background: var(--bg); color: var(--text); font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height: 1.55; }
      .layout { display: grid; grid-template-columns: 290px minmax(0, 1fr); min-height: 100vh; }
      nav { border-right: 1px solid var(--line); background: var(--panel); padding: 20px; overflow: auto; }
      nav strong { display: block; margin-bottom: 14px; font-size: 1rem; }
      nav a { display: block; padding: 8px 10px; border-radius: 6px; color: var(--muted); text-decoration: none; overflow-wrap: anywhere; }
      nav a:hover, nav a.active { background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--text); }
      main { max-width: 980px; width: 100%; padding: 34px clamp(20px, 5vw, 64px); }
      h1, h2, h3 { line-height: 1.15; letter-spacing: 0; }
      h1 { font-size: clamp(2rem, 5vw, 3.4rem); margin: 0 0 22px; }
      h2 { margin-top: 34px; border-top: 1px solid var(--line); padding-top: 24px; }
      a { color: var(--accent); }
      code { background: color-mix(in srgb, var(--line) 55%, transparent); padding: 0.12rem 0.32rem; border-radius: 4px; }
      pre { background: #0b0d10; color: #eef2f7; padding: 16px; border-radius: 8px; overflow: auto; }
      pre code { background: transparent; padding: 0; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid var(--line); padding: 8px; text-align: left; }
      @media (max-width: 760px) { .layout { grid-template-columns: 1fr; } nav { border-right: 0; border-bottom: 1px solid var(--line); max-height: 42vh; } }
    </style>
  </head>
  <body>
    <div class="layout">
      <nav><strong>Spotify Display Docs</strong>${nav}</nav>
      <main>${body}</main>
    </div>
  </body>
</html>`;
}

async function route(req, res) {
  try {
    if (req.url === "/favicon.ico") {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url, `http://${req.headers.host}`);
    const activeRoute = url.pathname;
    const { markdown } = await readDoc(activeRoute);
    const nav = await renderNav(activeRoute);
    const html = page("Spotify Display Docs", nav, markdownToHtml(markdown));
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
  } catch (error) {
    res.writeHead(error.statusCode || 404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(error.message || "Documentation page not found");
  }
}

const server = http.createServer(route);
server.on("error", (error) => {
  console.error(`Unable to start documentation server on ${host}:${port}: ${error.message}`);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log(`Documentation server: http://${host}:${port}`);
});

if (process.argv[1] !== fileURLToPath(import.meta.url)) {
  server.close();
}
