/** The "job" charts in one language: a page loads only its own dictionary. */
import JobStory from "@/components/JobStory";
import { en } from "@/i18n/en";
import { speak } from "@/i18n/lang";
import { LangContext } from "@/i18n/react";

const L = speak("en", en);

export default function Island({ packed }: { packed: string }) {
  return (
    <LangContext.Provider value={L}>
      <JobStory packed={packed} />
    </LangContext.Provider>
  );
}
