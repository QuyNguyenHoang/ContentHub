import { useCallback, useEffect, useRef, useState } from "react";
import { splitSpeech } from "./readerStore";

const supported = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

/** Đọc thành tiếng bằng giọng có sẵn của trình duyệt. */
export default function useSpeech(text: string) {
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const run = useRef(0);

  const stop = useCallback(() => {
    run.current += 1;
    if (supported()) window.speechSynthesis.cancel();
    setState("idle");
  }, []);

  useEffect(() => stop, [stop, text]);

  const play = () => {
    stop();
    const id = run.current;
    const parts = splitSpeech(text);
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(({ lang }) => lang.startsWith("vi"));
    const next = (index: number) => {
      if (id !== run.current) return;
      if (index >= parts.length) return setState("idle");
      const speech = new SpeechSynthesisUtterance(parts[index]);
      speech.lang = "vi-VN";
      if (voice) speech.voice = voice;
      speech.onend = () => next(index + 1);
      speech.onerror = () => id === run.current && setState("idle");
      window.speechSynthesis.speak(speech);
    };
    setState("playing");
    next(0);
  };

  const toggle = () => {
    if (state === "playing") {
      window.speechSynthesis.pause();
      setState("paused");
    } else if (state === "paused") {
      window.speechSynthesis.resume();
      setState("playing");
    } else play();
  };

  return { state, toggle, stop, supported: supported() };
}
