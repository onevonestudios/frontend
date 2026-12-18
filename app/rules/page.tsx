"use client";

import { useState } from "react";
import PublicPage from "@/components/landing/PublicPage";
import { Rulebook } from "./Rulebook";

export default function RulesPage() {
  const [query, setQuery] = useState("");
  return (
    <PublicPage page="rules" intro="Check the streaming requirements before kick-off, or find out what to do if a match goes wrong.">
      <Rulebook query={query} onChange={setQuery} />
    </PublicPage>
  );
}
