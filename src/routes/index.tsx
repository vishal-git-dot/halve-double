import { createFileRoute } from "@tanstack/react-router";
import { HalveApp } from "@/components/halve/HalveApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Halve & Double — watch multiplication get easier" },
      { name: "description", content: "Type two numbers and watch halving and doubling, and the Russian peasant method, animate on a chalkboard." },
      { property: "og:title", content: "Halve & Double" },
      { property: "og:description", content: "Watch multiplication get easier, animated on a chalkboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HalveApp,
});
