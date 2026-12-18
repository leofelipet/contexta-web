import type { Message } from "./types";

const transcriptionStatus: Record<string, string> = {
  pending: "Transcrição pendente",
  processing: "Transcrição em processamento",
  retry: "Nova tentativa de transcrição",
  failed: "Não foi possível transcrever o áudio",
};

export function messageDisplay(message: Pick<Message, "text" | "transcription" | "type">) {
  const isAudio = message.type?.toLowerCase() === "audio";
  const transcript = message.transcription?.text?.trim();
  const text = transcript || message.text?.trim();

  return {
    isAudio,
    text: text || (isAudio ? "[Áudio]" : `[${message.type || "mensagem"}]`),
    audioLabel: isAudio
      ? transcript
        ? "Transcrição do áudio"
        : transcriptionStatus[message.transcription?.status.toLowerCase() || ""] || "Áudio"
      : undefined,
  };
}

/** "image" is shown inline; "file" (document, video) gets a download link. Provider type names vary, so match loosely. */
export function mediaKind(type?: string): "image" | "file" | null {
  const value = type?.toLowerCase() ?? "";
  if (value.includes("image") || value.includes("sticker")) return "image";
  if (value.includes("document") || value.includes("video")) return "file";
  return null;
}
