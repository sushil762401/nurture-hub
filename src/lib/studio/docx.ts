import { unzipSync, strFromU8 } from "fflate";
import { parseLines } from "./parse";

function xml(bytes: Uint8Array) {
  const source = strFromU8(bytes);
  if (/<!DOCTYPE/i.test(source)) throw Error();
  const doc = new DOMParser().parseFromString(source, "application/xml");
  if (doc.querySelector("parsererror")) throw Error();
  return doc;
}
const elements = (node: Document | Element, name: string) =>
  Array.from(node.getElementsByTagNameNS("*", name));
function attr(node: Element | undefined, name = "val") {
  return node?.getAttributeNS(node.namespaceURI, name) ?? node?.getAttribute("w:" + name) ?? "";
}
const value = (node: Element, name: string) => attr(elements(node, name)[0]);

export function readDocx(bytes: Uint8Array) {
  let doc, numbering;
  try {
    let total = 0;
    const files = unzipSync(bytes, {
      filter: (file) => {
        if (!/^word\/(document|numbering)\.xml$/.test(file.name)) return false;
        total += file.originalSize;
        if (total > 8 * 1024 * 1024) throw Error();
        return true;
      },
    });
    doc = xml(files["word/document.xml"]!);
    if (files["word/numbering.xml"]) numbering = xml(files["word/numbering.xml"]);
    if (doc.documentElement.localName !== "document") throw Error();
  } catch {
    throw Error(
      "Cannot open this file. Use a valid, unencrypted DOCX with less than 8 MB of document XML.",
    );
  }
  const formats = new Map<string, string>();
  if (numbering) {
    const definitions = new Map(
      elements(numbering, "abstractNum").map((n) => [attr(n, "abstractNumId"), n]),
    );
    for (const n of elements(numbering, "num")) {
      const def = definitions.get(value(n, "abstractNumId"));
      if (def)
        for (const level of elements(def, "lvl"))
          formats.set(attr(n, "numId") + ":" + attr(level, "ilvl"), value(level, "numFmt"));
    }
  }
  const lines = elements(doc, "p")
    .map((p) => {
      const style = value(p, "pStyle").replace(/\s/g, "");
      const runs = elements(p, "r").filter((r) => elements(r, "t").length);
      const bold =
        runs.length > 0 &&
        runs.every((r) => elements(r, "b").some((b) => !["0", "false"].includes(attr(b))));
      const text = elements(p, "*")
        .map((n) =>
          n.localName === "t"
            ? n.textContent
            : ["tab", "br", "cr"].includes(n.localName)
              ? " "
              : "",
        )
        .join("")
        .replace(/\s+/g, " ")
        .trim();
      const num = value(p, "numId");
      let type: "p" | "ol" | "ul" = "p";
      const prefix = text.match(/^([-*•▪◦–]|\d+[.)])\s+/);
      if (!/^heading/i.test(style)) {
        if (num && num !== "0")
          type =
            (formats.get(num + ":" + (value(p, "ilvl") || "0")) ?? "bullet") === "bullet"
              ? "ul"
              : "ol";
        else if (prefix) type = /\d/.test(prefix[1]!) ? "ol" : "ul";
        else if (/^list(bullet|number)/i.test(style)) type = /number/i.test(style) ? "ol" : "ul";
      }
      return { text: type === "p" ? text : text.slice(prefix?.[0].length ?? 0), style, bold, type };
    })
    .filter((l) => l.text);
  if (!lines.length) throw Error("No readable paragraphs in this document.");
  const result = parseLines(lines);
  if (["drawing", "pict", "tbl", "object"].some((n) => elements(doc, n).length))
    result.warnings.push(
      "Images and objects are omitted. Tables are converted to text. Check the preview.",
    );
  return result;
}
