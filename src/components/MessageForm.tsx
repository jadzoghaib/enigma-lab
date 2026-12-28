import { useState } from "react";
import { toNums, toTypeable } from "../engine/alphabet";

/** Types a whole message in one go. Works for ciphertext too, spaces and all. */
export function MessageForm({ onType }: { onType: (letters: number[]) => void }) {
  const [text, setText] = useState("");
  const letters = toNums(toTypeable(text));
  return (
    <form
      className="message"
      onSubmit={(e) => {
        e.preventDefault();
        onType(letters);
        setText("");
      }}
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Message"
        placeholder="Type or paste a message"
        autoComplete="off"
        spellCheck={false}
      />
      <button disabled={letters.length === 0}>Encipher</button>
    </form>
  );
}
