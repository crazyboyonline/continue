import { Readability } from "@mozilla/readability";
import { JSDOM } from "jsdom";
import { NodeHtmlMarkdown } from "node-html-markdown";

import { BaseContextProvider } from "..";
import {
  ContextItem,
  ContextProviderDescription,
  ContextProviderExtras,
  FetchFunction,
} from "../../index.js";
import { fetchFavicon } from "../../util/fetchFavicon";

class DatasheetContextProvider extends BaseContextProvider {
  static description: ContextProviderDescription = {
    title: "datasheet",
    displayTitle: "Datasheet",
    description: "Fetch product datasheet content by URL or part number",
    type: "query",
  };

  async getContextItems(
    query: string,
    extras: ContextProviderExtras,
  ): Promise<ContextItem[]> {
    return await getDatasheetContextItems(query, extras.fetch);
  }
}

export default DatasheetContextProvider;

export async function getDatasheetContextItems(
  query: string,
  fetchFn: FetchFunction,
): Promise<ContextItem[]> {
  try {
    let targetUrl: URL | undefined;

    // If query looks like a URL, use it directly
    try {
      if (query.startsWith("http://") || query.startsWith("https://")) {
        targetUrl = new URL(query);
      }
    } catch (e) {
      // ignore parse errors
    }

    // If not a URL, attempt to search on Microchip for a product page
    if (!targetUrl) {
      const searchUrl = new URL(
        `https://www.microchip.com/en-us/search?query=${encodeURIComponent(
          query,
        )}`,
      );
      const searchResp = await fetchFn(searchUrl);
      const searchHtml = await searchResp.text();
      const searchDom = new JSDOM(searchHtml);
      const searchDoc = searchDom.window.document;
      // Heuristic: find first link to a product or document page
      const anchors = searchDoc.querySelectorAll<HTMLAnchorElement>("a");
      const candidate = Array.from(anchors).find((anchor) => {
        const href = anchor.getAttribute("href") || "";
        return (
          href.includes("/product/") ||
          href.includes("/en-us/product/") ||
          href.includes("/docs/")
        );
      });
      if (candidate) {
        const href = candidate.href || candidate.getAttribute("href") || "";
        if (href) {
          targetUrl = new URL(href, searchUrl);
        }
      }
    }

    if (!targetUrl) {
      return [];
    }

    // If it's a PDF, we cannot reliably parse PDFs here without heavy deps.
    // Return a minimal item pointing to the PDF URL.
    if (targetUrl.pathname.toLowerCase().endsWith(".pdf")) {
      const icon = await fetchFavicon(targetUrl);
      return [
        {
          icon,
          description: targetUrl.toString(),
          content:
            "This is a PDF datasheet. Open the URL to view details. If you need text extraction, download and attach the relevant sections.",
          name: targetUrl.pathname.split("/").pop() || "Datasheet PDF",
          uri: {
            type: "url",
            value: targetUrl.toString(),
          },
        },
      ];
    }

    const icon = await fetchFavicon(targetUrl);
    const resp = await fetchFn(targetUrl);
    const html = await resp.text();

    // Fallback to existing URL parser behavior when possible
    // Reuse getUrlContextItems from URLContextProvider to avoid duplicating logic
    try {
      const { getUrlContextItems } = await import("./URLContextProvider.js");
      const items = await getUrlContextItems(targetUrl.toString(), fetchFn);
      if (items?.length) {
        // Replace icon with site favicon when available
        items[0].icon = items[0].icon || icon;
        return items;
      }
    } catch (e) {
      // If import fails, fall back to simple Readability-based extraction
    }

    const dom = new JSDOM(html);
    const reader = new Readability(dom.window.document);
    const article = reader.parse();
    const content = article?.content || "";
    const markdown = NodeHtmlMarkdown.translate(content, {}, undefined, undefined);
    const title = article?.title || targetUrl.pathname;

    return [
      {
        icon,
        description: targetUrl.toString(),
        content: markdown,
        name: title,
        uri: { type: "url", value: targetUrl.toString() },
      },
    ];
  } catch (e) {
    console.log(e);
    return [];
  }
}

