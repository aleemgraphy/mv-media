import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Media Value Stores — Good tech, thoughtfully chosen",
  description:
    "Explore a considered collection of everyday technology, audio, and useful accessories.",
};

const designContract = `<!--
THESIS: A product-first electronics shop that makes thoughtful discovery feel as tangible as the devices; it refuses the generic marketplace grid.
OWN-WORLD: Forest-green stages, deep emerald fields, electric-lime wayfinding, soft product light, and restrained brass-like rules.
STORY: Find a category, compare a small development catalog, add a product, and enter a clearly configured hosted checkout.
FIRST VIEWPORT: Brand and search at the top; a two-column product-stage hero below; one unmistakable shop action; categories immediately in view.
FORM: User-pinned category-led ecommerce direction, first choice over seed assignment 3; right-side product stage with browsable category shelf; seed 785403cb.
-->`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div
          aria-hidden="true"
          hidden
          dangerouslySetInnerHTML={{ __html: designContract }}
        />
        {children}
      </body>
    </html>
  );
}
