import type { Metadata } from "next";
import { EditorWorkspace } from "@/components/editor/editor-workspace";

export const metadata: Metadata = {
  title: "Room Editor",
  description:
    "Drag-and-drop 2D and 3D room editor. Arrange furniture, set dimensions, and pick colors — your design saves automatically.",
};

export default function EditorPage() {
  return <EditorWorkspace />;
}
