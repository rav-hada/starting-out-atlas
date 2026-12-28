/** The "paid" charts in one language: a page loads only its own dictionary. */
import PaidStory from "@/components/PaidStory";
import { fr } from "@/i18n/fr";
import { speak } from "@/i18n/lang";
import { LangContext } from "@/i18n/react";

const L = speak("fr", fr);

export default function Island({ packed, chapter }: { packed: string; chapter?: "pay" | "home" }) {
  return (
    <LangContext.Provider value={L}>
      <PaidStory packed={packed} chapter={chapter} />
    </LangContext.Provider>
  );
}
