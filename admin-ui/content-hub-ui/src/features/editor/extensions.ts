import { mergeAttributes, Node } from "@tiptap/core";
import {
  Details,
  DetailsContent,
  DetailsSummary,
} from "@tiptap/extension-details";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import ResizeImage from "tiptap-extension-resize-image";
import { Footnote, MathBlock, VideoBlock } from "./mediaNodes";
import { MoveBlock } from "./moveBlock";
import { SearchExtension } from "./search";

/** Hộp lưu ý. Khi xuất Markdown thì thành trích dẫn. */
export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  parseHTML: () => [{ tag: "div[data-callout]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "div",
    mergeAttributes(HTMLAttributes, { "data-callout": "" }),
    0,
  ],
  renderMarkdown: (node, helpers) =>
    helpers
      .renderChildren(node.content ?? [], "\n\n")
      .split("\n")
      .map((line) => `> ${line}`.trimEnd())
      .join("\n"),
});

const PostImage = ResizeImage.extend({
  markdownTokenName: "image",
  parseMarkdown: (token, helpers) =>
    helpers.createNode("imageResize", {
      src: token.href,
      alt: token.text || null,
    }),
  renderMarkdown: (node) =>
    `![${node.attrs?.alt ?? ""}](${node.attrs?.src ?? ""})`,
});

export const createExtensions = (placeholder = "") => [
  StarterKit.configure({ underline: false, link: false }),
  Underline,
  PostImage,
  Link.configure({
    openOnClick: false,
    defaultProtocol: "https",
    HTMLAttributes: { rel: "noopener noreferrer nofollow" },
  }),
  Placeholder.configure({ placeholder }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  TaskList,
  TaskItem.configure({ nested: true }),
  TableKit.configure({ table: { resizable: false } }),
  Details.configure({ persist: true }),
  DetailsSummary,
  DetailsContent,
  Callout,
  Footnote,
  MathBlock,
  VideoBlock,
  MoveBlock,
  Markdown,
  SearchExtension,
];
