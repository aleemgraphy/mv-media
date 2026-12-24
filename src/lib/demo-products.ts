import type { Product } from "@/lib/types";

export const demoProducts: Product[] = [
  {
    id: "studio-headphones",
    slug: "studio-wireless-headphones",
    name: "Studio wireless headphones",
    category: "Audio",
    description: "Comfort-first sound for the long way home.",
    priceCents: 12900,
    imageUrl:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Over-ear headphones photographed in a studio",
    featured: true,
  },
  {
    id: "everyday-earbuds",
    slug: "everyday-wireless-earbuds",
    name: "Everyday wireless earbuds",
    category: "Audio",
    description: "A pocket-sized pair for playlists on the move.",
    priceCents: 7900,
    imageUrl:
      "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Wireless earbuds and charging case",
    featured: false,
  },
  {
    id: "field-watch",
    slug: "field-smart-watch",
    name: "Field smart watch",
    category: "Wearables",
    description: "A clear glance at the things that keep you moving.",
    priceCents: 14900,
    imageUrl:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A wristwatch photographed against a clean background",
    featured: true,
  },
  {
    id: "everyday-phone",
    slug: "everyday-smartphone",
    name: "Everyday smartphone",
    category: "Phones",
    description: "A familiar shape with room for the whole day.",
    priceCents: 69900,
    imageUrl:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A smartphone shown from the back",
    featured: false,
  },
  {
    id: "room-speaker",
    slug: "room-wireless-speaker",
    name: "Room wireless speaker",
    category: "Audio",
    description: "Bring a little more sound into the room.",
    priceCents: 8900,
    imageUrl:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A compact speaker on a neutral backdrop",
    featured: false,
  },
  {
    id: "creator-camera",
    slug: "creator-mirrorless-camera",
    name: "Creator mirrorless camera",
    category: "Creator tools",
    description: "A hands-on camera for the ideas worth keeping.",
    priceCents: 54900,
    imageUrl:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A camera and lens photographed in warm studio light",
    featured: true,
  },
  {
    id: "pocket-drive",
    slug: "pocket-solid-state-drive",
    name: "Pocket solid-state drive",
    category: "Accessories",
    description: "A small place to take your files with you.",
    priceCents: 9900,
    imageUrl:
      "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A portable storage drive",
    featured: false,
  },
  {
    id: "play-controller",
    slug: "wireless-game-controller",
    name: "Wireless game controller",
    category: "Gaming",
    description: "Settle into another round, at your own pace.",
    priceCents: 6900,
    imageUrl:
      "https://images.unsplash.com/photo-1607853202273-797f1c22a38e?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A video game controller in a colorful setup",
    featured: false,
  },
];
