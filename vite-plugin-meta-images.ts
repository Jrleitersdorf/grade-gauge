import type { Plugin } from "vite";
import fs from "fs";
import path from "path";

/**
 * Vite plugin that updates og:image and twitter:image meta tags
 * to point to the app's opengraph image at a configured deployment URL.
 * Set PUBLIC_URL (e.g. https://example.com) to activate.
 */
export function metaImagesPlugin(): Plugin {
  return {
    name: "vite-plugin-meta-images",
    transformIndexHtml(html) {
      const baseUrl = process.env.PUBLIC_URL;
      if (!baseUrl) {
        return html;
      }

      const publicDir = path.resolve(process.cwd(), "client", "public");
      const candidates: Array<[string, string]> = [
        ["opengraph.png", "png"],
        ["opengraph.jpg", "jpg"],
        ["opengraph.jpeg", "jpeg"],
      ];
      const found = candidates.find(([file]) =>
        fs.existsSync(path.join(publicDir, file)),
      );
      if (!found) return html;

      const imageUrl = `${baseUrl.replace(/\/$/, "")}/opengraph.${found[1]}`;

      html = html.replace(
        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/g,
        `<meta property="og:image" content="${imageUrl}" />`,
      );
      html = html.replace(
        /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/g,
        `<meta name="twitter:image" content="${imageUrl}" />`,
      );

      return html;
    },
  };
}
