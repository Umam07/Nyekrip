"use client";

import React, { useMemo } from "react";

/**
 * Lightweight Java syntax highlighter dengan palet warna ala VS Code (Dark+).
 *
 * Tujuan: pada blok "Contoh Implementasi Kode Java" tiap token (keyword,
 * tipe, method, variabel, string, angka, komentar) punya warna berbeda
 * sehingga mudah dibedakan — bukan lagi flat satu warna.
 *
 * Tokenizer ini murni regex (tanpa dependency baru) dan cukup untuk
 * snippet-snippet pembelajaran di dalam aplikasi.
 */

type TokenKind =
  | "comment"
  | "string"
  | "annotation"
  | "number"
  | "keywordControl"
  | "keywordDecl"
  | "constant"
  | "type"
  | "method"
  | "variable"
  | "plain";

export interface Token {
  kind: TokenKind;
  value: string;
}

/* ---------- Palet warna VS Code Dark+ (latar #1e1e1e) ---------- */
const COLOR: Record<TokenKind, string | null> = {
  comment: "#6A9955", // hijau komentar
  string: "#CE9178", // oranye string
  annotation: "#DCDCAA", // kuning emas anotasi (@Override)
  number: "#B5CEA8", // hijau muda angka
  keywordControl: "#C586C0", // ungu keyword alur (if, for, return, new)
  keywordDecl: "#569CD6", // biru keyword deklarasi & tipe primitif
  constant: "#569CD6", // true / false / null
  type: "#4EC9B0", // teal nama class / interface
  method: "#DCDCAA", // kuning nama method
  variable: "#9CDCFE", // biru muda variabel / field
  plain: null,
};

const CONTROL_KEYWORDS = new Set([
  "if", "else", "for", "while", "do", "switch", "case", "default",
  "break", "continue", "return", "try", "catch", "finally", "throw",
  "throws", "new", "instanceof", "yield", "assert",
]);

const DECL_KEYWORDS = new Set([
  "abstract", "class", "interface", "enum", "extends", "implements",
  "import", "package", "public", "private", "protected", "static",
  "final", "native", "synchronized", "transient", "volatile", "strictfp",
  "void", "boolean", "byte", "char", "short", "int", "long", "float",
  "double", "this", "super", "var", "record", "sealed", "permits",
  "const", "goto",
]);

const CONSTANTS = new Set(["true", "false", "null"]);

const TOKEN_RE = new RegExp(
  [
    "(?<block>\\/\\*[\\s\\S]*?\\*\\/)", // /* block comment */
    "(?<line>\\/\\/[^\\n]*)", // // line comment
    "(?<string>\"(?:\\\\.|[^\"\\\\\\n])*\")", // "string"
    "(?<char>'(?:\\\\.|[^'\\\\\\n])*')", // 'c'
    "(?<annotation>@[A-Za-z_$][\\w$]*)", // @Override
    "(?<number>\\b(?:0[xX][0-9a-fA-F_]+[lL]?|0[bB][01_]+[lL]?|\\d[\\d_]*(?:\\.[\\d_]+)?(?:[eE][+-]?\\d+)?[fFdDlL]?))", // 42, 3.14f, 0xFF, 1_000L
    "(?<ident>[A-Za-z_$][\\w$]*)", // identifier
    "(?<ws>\\s+)", // whitespace
    "(?<punct>[^\\s\\w$\"'`]+)", // operator / punctuation (exclude quotes)
  ].join("|"),
  "g",
);

function classifyIdentifier(word: string, restOfCode: string, afterDot: boolean): TokenKind {
  if (CONTROL_KEYWORDS.has(word)) return "keywordControl";
  if (DECL_KEYWORDS.has(word)) return "keywordDecl";
  if (CONSTANTS.has(word)) return "constant";

  // Dipanggil sebagai method: identifier diikuti tanda "("
  if (/^\s*\(/.test(restOfCode)) return "method";

  // Field / property setelah titik (contoh: System.out, Math.PI)
  if (afterDot) return "variable";

  // Nama konstanta (SCREAMING_SNAKE_CASE) → variabel
  if (/^[A-Z][A-Z0-9_]*$/.test(word) && word.length > 1) return "variable";

  // Nama diawali huruf kapital → nama tipe/class
  if (/^[A-Z]/.test(word)) return "type";

  return "variable";
}

export function tokenize(code: string, language = "java"): Token[] {
  const lang = (language || "java").toLowerCase();
  const isJava = ["java", "jav", "kt", "kotlin"].includes(lang);
  if (!isJava) return [{ kind: "plain", value: code }];

  const tokens: Token[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let afterDot = false;

  TOKEN_RE.lastIndex = 0;
  while ((match = TOKEN_RE.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: "plain", value: code.slice(lastIndex, match.index) });
    }

    const g = match.groups ?? {};
    let kind: TokenKind = "plain";

    if (g.block || g.line) {
      kind = "comment";
    } else if (g.string || g.char) {
      kind = "string";
    } else if (g.annotation) {
      kind = "annotation";
    } else if (g.number) {
      kind = "number";
    } else if (g.ident) {
      kind = classifyIdentifier(g.ident, code.slice(TOKEN_RE.lastIndex), afterDot);
    }

    if (g.punct) {
      afterDot = g.punct.endsWith(".");
    } else if (!g.ws) {
      afterDot = false;
    }

    tokens.push({ kind, value: match[0] });
    lastIndex = TOKEN_RE.lastIndex;
  }

  if (lastIndex < code.length) {
    tokens.push({ kind: "plain", value: code.slice(lastIndex) });
  }

  return tokens;
}

/**
 * Render kode dengan pewarnaan token ala VS Code.
 * Bahasa yang didukung: Java/Kotlin. Bahasa lain ditampilkan polos.
 */
export function HighlightedCode({
  code,
  language = "java",
}: {
  code: string;
  language?: string;
}) {
  const tokens = useMemo(() => tokenize(code, language), [code, language]);

  return (
    <>
      {tokens.map((token, i) => {
        const color = COLOR[token.kind];
        if (color) {
          return (
            <span key={i} style={{ color }}>
              {token.value}
            </span>
          );
        }
        return <React.Fragment key={i}>{token.value}</React.Fragment>;
      })}
    </>
  );
}

export default HighlightedCode;
