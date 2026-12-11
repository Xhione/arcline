// Sample products of the fictional store "Arcline". Used by the seed and the nightly demo reset.
// Photos are real product photos from Unsplash (free to use under the Unsplash licence); the
// product names and brands are made up.

import type { Category } from "@/lib/pricing";

export type SampleProduct = {
  slug: string;
  name: string;
  category: Category;
  tagline: string;
  description: string;
  highlights: string[];
  specs: string[];
  tags: string[];
  image: string;
  imageAlt: string;
  variantLabel?: string;
  variants?: string[];
  priceCents: number;
  compareCents?: number;
  stock: number;
  featured?: boolean;
};

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

export const sampleProducts: SampleProduct[] = [
  {
    slug: "halo-anc",
    name: "Halo ANC",
    category: "HEADPHONES",
    tagline: "Quiet on demand. 50 hours between charges.",
    description:
      "Over-ear headphones for long flights and open-plan offices. Hybrid noise cancelling takes out engine hum and keyboard clatter, and the memory-foam cushions stay comfortable past the third hour. Two devices connect at once, so a call on your phone does not kick the laptop off.",
    highlights: ["Hybrid ANC, −38 dB", "50 h battery, 10 min = 5 h", "Multipoint Bluetooth 5.4", "Folds flat, 254 g"],
    specs: ["Driver: 40 mm dynamic", "Battery: 50 h (ANC on 38 h)", "Charging: USB-C, fast charge", "Codecs: SBC, AAC, LDAC", "Weight: 254 g", "Warranty: 2 years"],
    tags: ["work", "travel", "wireless", "quiet"],
    image: photo("1520170350707-b2da59970118"),
    imageAlt: "Black over-ear wireless headphones on a dark background",
    variantLabel: "Colour",
    variants: ["Graphite", "Silver"],
    priceCents: 24900,
    compareCents: 29900,
    stock: 34,
    featured: true,
  },
  {
    slug: "halo-studio",
    name: "Halo Studio",
    category: "HEADPHONES",
    tagline: "Wired monitors for mixing and long edits.",
    description:
      "A flat, honest sound for people who make audio rather than just listen to it. The cable detaches, the pads are replaceable and there is nothing to charge. Comes with a 3 m coiled cable and a 6.3 mm adapter.",
    highlights: ["Flat studio tuning", "Detachable 3 m cable", "Replaceable velour pads"],
    specs: ["Driver: 45 mm", "Impedance: 38 Ω", "Frequency: 5 Hz – 40 kHz", "Connection: 3.5 mm + 6.3 mm adapter", "Weight: 290 g", "Warranty: 2 years"],
    tags: ["creative", "streaming"],
    image: photo("1487215078519-e21cc028cb29"),
    imageAlt: "Silver studio headphones lying on a black surface",
    priceCents: 17900,
    stock: 21,
  },
  {
    slug: "riot-x7-wireless",
    name: "Riot X7 Wireless",
    category: "HEADPHONES",
    tagline: "Hear the footsteps before you see them.",
    description:
      "A low-latency 2.4 GHz gaming headset with a flip-to-mute boom mic. Plug the dongle into a PC or console and it just works; switch to Bluetooth for your phone. Soft lighting on the cups, which you can turn off.",
    highlights: ["2.4 GHz + Bluetooth", "Flip-to-mute mic", "40 h battery", "Spatial audio on PC"],
    specs: ["Driver: 50 mm", "Latency: < 20 ms (2.4 GHz)", "Battery: 40 h (lighting off)", "Mic: detachable, cardioid", "Works with: PC, PS5, Switch, phone", "Weight: 310 g"],
    tags: ["gaming", "wireless", "rgb"],
    image: photo("1560419015-7c427e8ae5ba"),
    imageAlt: "Person playing on a PC wearing a black gaming headset with red lights",
    priceCents: 15900,
    stock: 18,
    featured: true,
  },
  {
    slug: "drift-buds",
    name: "Drift Buds",
    category: "HEADPHONES",
    tagline: "Small enough to forget you are wearing them.",
    description:
      "True wireless earbuds with noise cancelling and a case that fits in the coin pocket of your jeans. Six microphones keep calls clear on a windy street. Three sizes of tips in the box.",
    highlights: ["ANC + transparency mode", "8 h buds, 32 h with case", "IPX5 sweat-proof"],
    specs: ["Battery: 8 h + 24 h case", "Charging: USB-C, wireless", "Water: IPX5", "Mics: 6", "Weight: 4.8 g per bud"],
    tags: ["travel", "wireless", "compact", "work"],
    image: photo("1655560378428-7605bda51749"),
    imageAlt: "Black wireless earbuds in an open charging case on a sage background",
    variantLabel: "Colour",
    variants: ["Black", "Sage"],
    priceCents: 11900,
    stock: 46,
  },
  {
    slug: "riot-x3",
    name: "Riot X3",
    category: "HEADPHONES",
    tagline: "A wired headset that does the basics well.",
    description:
      "No battery, no software, no fuss. A light headset with a steel band, a decent mic and a volume wheel on the cup. Good first headset or a spare for the second desk.",
    highlights: ["3.5 mm + USB adapter", "Steel headband", "Volume wheel on the cup"],
    specs: ["Driver: 50 mm", "Connection: 3.5 mm, USB-C adapter", "Mic: boom, noise-reducing", "Weight: 265 g"],
    tags: ["gaming"],
    image: photo("1610041321327-b794c052db27"),
    imageAlt: "Wired gaming headset on a desk lit in pink and purple",
    priceCents: 7900,
    stock: 3,
  },
  {
    slug: "keyframe-75",
    name: "Keyframe 75",
    category: "KEYBOARDS",
    tagline: "The keyboard that makes typing feel good again.",
    description:
      "A 75% aluminium keyboard with gasket mounting and hot-swap sockets. Each key lands on a soft cushion, so long typing sessions are quieter and easier on the fingers. Works over a cable, Bluetooth or the 2.4 GHz dongle.",
    highlights: ["Gasket mount, CNC aluminium", "Hot-swap switches", "Bluetooth, 2.4 GHz, USB-C", "Mac and Windows keycaps"],
    specs: ["Layout: 75%, 84 keys", "Case: aluminium", "Switches: hot-swap, 5-pin", "Battery: 4000 mAh", "Polling: 1000 Hz (wired, 2.4 GHz)", "Weight: 1.6 kg"],
    tags: ["work", "creative", "wireless", "compact"],
    image: photo("1618384887929-16ec33fab9ef"),
    imageAlt: "Compact black mechanical keyboard with orange keys on a marble desk",
    variantLabel: "Switches",
    variants: ["Linear", "Tactile", "Silent linear|+1000"],
    priceCents: 16900,
    stock: 27,
    featured: true,
  },
  {
    slug: "keyframe-65-pastel",
    name: "Keyframe 65 Pastel",
    category: "KEYBOARDS",
    tagline: "Colour on the desk, without the gamer look.",
    description:
      "The 65% sibling of the Keyframe 75 with thick PBT keycaps in teal, coral and cream. Small enough to leave room for the mouse, with the arrow keys you actually need.",
    highlights: ["PBT double-shot keycaps", "65% with arrow keys", "Hot-swap"],
    specs: ["Layout: 65%, 68 keys", "Keycaps: PBT, double-shot", "Connection: USB-C, Bluetooth", "Battery: 3000 mAh"],
    tags: ["creative", "compact", "wireless"],
    image: photo("1760708551859-6559dc9640b8"),
    imageAlt: "Mechanical keyboard with white, teal and coral keycaps",
    priceCents: 13900,
    stock: 15,
  },
  {
    slug: "vector-tkl",
    name: "Vector TKL",
    category: "KEYBOARDS",
    tagline: "Tenkeyless, fast and bright.",
    description:
      "A tenkeyless gaming keyboard with per-key lighting and a detachable cable. The frame is steel, so it does not flex when things get heated.",
    highlights: ["Per-key RGB", "Steel top plate", "Detachable USB-C cable"],
    specs: ["Layout: TKL, 87 keys", "Switches: linear red", "Polling: 1000 Hz", "Cable: USB-C, braided 1.8 m"],
    tags: ["gaming", "rgb"],
    image: photo("1626958390898-162d3577f293"),
    imageAlt: "Black gaming keyboard with orange backlight in a dark room",
    priceCents: 12900,
    stock: 22,
  },
  {
    slug: "vector-pro-he",
    name: "Vector Pro HE",
    category: "KEYBOARDS",
    tagline: "Magnetic switches you can tune per key.",
    description:
      "Hall-effect switches measure how far each key is pressed, so you set the actuation point yourself, from a feather-light 0.1 mm to a deliberate 4 mm. Rapid trigger resets the key the moment you lift.",
    highlights: ["Hall-effect switches", "Actuation 0.1–4.0 mm", "Rapid trigger", "8000 Hz polling"],
    specs: ["Layout: 75%", "Switches: magnetic, hall-effect", "Polling: 8000 Hz", "Software: web-based, no install"],
    tags: ["gaming", "rgb"],
    image: photo("1612198188060-c7c2a3b66eae"),
    imageAlt: "Close-up of a keyboard with blue backlit keys",
    priceCents: 21900,
    compareCents: 24900,
    stock: 9,
  },
  {
    slug: "glide-air-58",
    name: "Glide Air 58",
    category: "MICE",
    tagline: "58 grams. You will stop noticing it.",
    description:
      "An ultralight gaming mouse with a honeycomb shell and a soft paracord cable that never drags. The 26K sensor tracks on glass-smooth pads and rough cloth alike. No battery to charge, ever.",
    highlights: ["58 g honeycomb shell", "26K DPI sensor", "8000 Hz polling", "Paracord cable"],
    specs: ["Weight: 58 g", "Sensor: 26,000 DPI", "Polling: up to 8000 Hz", "Cable: 1.8 m paracord", "Feet: PTFE"],
    tags: ["gaming"],
    image: photo("1771444700533-ff7aa34d29fe"),
    imageAlt: "Black honeycomb gaming mouse with a cable on a patterned mouse pad",
    variantLabel: "Colour",
    variants: ["Black", "White"],
    priceCents: 6900,
    stock: 40,
  },
  {
    slug: "glide-pro",
    name: "Glide Pro",
    category: "MICE",
    tagline: "The shape pros keep coming back to.",
    description:
      "A symmetrical shape that suits claw and palm grips, with optical switches that will not double-click after a year. Comes with a charging dock that doubles as the wireless receiver.",
    highlights: ["Optical switches", "Charging dock included", "Symmetrical shape"],
    specs: ["Weight: 63 g", "Sensor: 30,000 DPI", "Switches: optical", "Battery: 95 h"],
    tags: ["gaming", "wireless"],
    image: photo("1615663245857-ac93bb7c39e7"),
    imageAlt: "Black wireless mouse on a black surface",
    priceCents: 12900,
    stock: 12,
  },
  {
    slug: "ergo-flow",
    name: "Ergo Flow",
    category: "MICE",
    tagline: "Your wrist will thank you by Friday.",
    description:
      "A sculpted mouse that tilts your hand into a more natural position. Silent clicks, a free-spinning scroll wheel for long documents and three devices on one button.",
    highlights: ["Ergonomic, 25° tilt", "Silent clicks", "3 devices, 1 button", "70 days per charge"],
    specs: ["Sensor: 8,000 DPI, works on glass", "Connection: Bluetooth, USB receiver", "Battery: 70 days", "Weight: 98 g"],
    tags: ["work", "quiet", "wireless"],
    image: photo("1770479592116-d5e296fb8c6c"),
    imageAlt: "Black ergonomic computer mouse under a spotlight",
    priceCents: 9900,
    stock: 31,
  },
  {
    slug: "panorama-34",
    name: "Panorama 34",
    category: "MONITORS",
    tagline: "Two monitors' worth of space, no bezel in the middle.",
    description:
      "A 34-inch curved ultrawide with a 3440 × 1440 panel. Put a timeline across the full width or three windows side by side. One USB-C cable carries picture, data and 90 W of power to your laptop.",
    highlights: ["34\" curved, 3440 × 1440", "USB-C with 90 W power", "120 Hz IPS", "Built-in KVM"],
    specs: ["Panel: IPS, 1800R", "Resolution: 3440 × 1440", "Refresh: 120 Hz", "Colour: 98% DCI-P3", "Ports: USB-C 90 W, HDMI 2.1, DP 1.4", "Stand: height, tilt, swivel"],
    tags: ["work", "creative"],
    image: photo("1666771410140-0573b232426e"),
    imageAlt: "White curved ultrawide monitor on a white desk",
    variantLabel: "Stand",
    variants: ["Standard stand", "Gas-spring arm|+8900"],
    priceCents: 64900,
    compareCents: 74900,
    stock: 8,
    featured: true,
  },
  {
    slug: "pulse-34",
    name: "Pulse 34 OLED",
    category: "MONITORS",
    tagline: "Wraps around you. Motion stays sharp.",
    description:
      "A 34-inch curved OLED for games you want to sink into. Pixels switch in 0.03 ms, so there is no smearing in dark scenes, and the 1800R curve fills the edges of your vision without turning your head.",
    highlights: ["34\" curved OLED", "175 Hz, 0.03 ms", "3440 × 1440 ultrawide", "HDR True Black 400"],
    specs: ["Panel: QD-OLED, 1800R", "Resolution: 3440 × 1440", "Refresh: 175 Hz", "Response: 0.03 ms", "Ports: 2× HDMI 2.1, DP 1.4, USB-C", "Warranty: 3 years, burn-in included"],
    tags: ["gaming"],
    image: photo("1614179924047-e1ab49a0a0cf"),
    imageAlt: "Curved ultrawide gaming monitor on a desk lit in purple and blue",
    priceCents: 79900,
    stock: 14,
  },
  {
    slug: "canvas-27-4k",
    name: "Canvas 27 4K",
    category: "MONITORS",
    tagline: "Colour you can send to print.",
    description:
      "A factory-calibrated 4K monitor for photo and video work, with a report in the box. Text is crisp at 163 pixels per inch, and the USB-C hub means one cable to the laptop.",
    highlights: ["27\" 4K, factory calibrated", "99% Adobe RGB", "USB-C 65 W hub"],
    specs: ["Panel: IPS", "Resolution: 3840 × 2160", "Colour: 99% Adobe RGB, ΔE < 2", "Ports: USB-C 65 W, HDMI, DP, 3× USB-A"],
    tags: ["creative", "work"],
    image: photo("1764588037085-a78240016f8b"),
    imageAlt: "Monitor on a modern desk with plants",
    priceCents: 52900,
    stock: 6,
  },
  {
    slug: "arc-14-studio",
    name: "Arc 14 Studio",
    category: "LAPTOPS",
    tagline: "A real workstation that weighs 1.3 kg.",
    description:
      "A 14-inch laptop with a 3K 120 Hz screen, a fast 12-core chip and a battery that lasts a working day of browser tabs and a bit of editing. Two Thunderbolt ports, HDMI and an SD slot, so you can leave the dongles at home.",
    highlights: ["14\" 3K 120 Hz OLED", "12-core CPU", "Up to 18 h battery", "1.3 kg aluminium"],
    specs: ["Display: 14\" 2880 × 1800 OLED, 120 Hz", "CPU: 12 cores", "Graphics: integrated, AV1 encode", "Ports: 2× Thunderbolt 4, HDMI 2.1, SD", "Battery: 75 Wh", "Weight: 1.3 kg"],
    tags: ["work", "creative", "travel"],
    image: photo("1531297484001-80022131f5a1"),
    imageAlt: "Grey laptop open on a dark surface",
    variantLabel: "Memory & storage",
    variants: ["16 GB · 512 GB", "32 GB · 1 TB|+30000", "64 GB · 2 TB|+70000"],
    priceCents: 149900,
    stock: 11,
  },
  {
    slug: "arc-16-blade",
    name: "Arc 16 Blade",
    category: "LAPTOPS",
    tagline: "Desktop graphics you can carry to a LAN party.",
    description:
      "A 16-inch gaming laptop with a 240 Hz panel, a vapour-chamber cooler and a graphics card that runs new releases at high settings. The keyboard has per-key lighting and full-size arrow keys.",
    highlights: ["RTX 5070 Ti laptop GPU", "16\" QHD+ 240 Hz", "Vapour-chamber cooling", "Per-key RGB"],
    specs: ["Display: 16\" 2560 × 1600, 240 Hz", "GPU: RTX 5070 Ti, 140 W", "Memory: 32 GB DDR5", "Storage: 1 TB NVMe", "Weight: 2.4 kg"],
    tags: ["gaming", "rgb"],
    image: photo("1606229365485-93a3b8ee0385"),
    imageAlt: "Black laptop with a lit keyboard in a dim room",
    variantLabel: "Graphics",
    variants: ["RTX 5070 Ti", "RTX 5080|+40000"],
    priceCents: 199900,
    stock: 5,
  },
  {
    slug: "monolith",
    name: "Monolith",
    category: "DESKTOPS",
    tagline: "Built, tested and cable-managed before it ships.",
    description:
      "A gaming PC we assemble and stress-test for 24 hours before it leaves. Quiet fans, a 360 mm liquid cooler and room to upgrade later. Windows is installed and updated; you plug it in and play.",
    highlights: ["Ryzen 7 9800X3D", "Up to RTX 5080", "360 mm liquid cooling", "24 h stress test"],
    specs: ["CPU: Ryzen 7 9800X3D", "Memory: 32 GB DDR5-6000", "Storage: 2 TB NVMe Gen4", "Cooling: 360 mm AIO", "PSU: 850 W, 80+ Gold", "Warranty: 3 years parts & labour"],
    tags: ["gaming", "rgb", "streaming"],
    image: photo("1587202372775-e229f172b9d7"),
    imageAlt: "Gaming PC case with glowing cyan fans",
    variantLabel: "Graphics",
    variants: ["RTX 5070", "RTX 5070 Ti|+25000", "RTX 5080|+55000"],
    priceCents: 219900,
    compareCents: 239900,
    stock: 4,
    featured: true,
  },
  {
    slug: "cube-sff",
    name: "Cube SFF",
    category: "DESKTOPS",
    tagline: "A full desktop the size of a shoebox.",
    description:
      "A small-form-factor PC in a wood-panelled case that looks at home in a living room. It is quiet under load and still fits a full-size graphics card for editing and the odd game.",
    highlights: ["11 litre case", "Under 30 dB at idle", "Full-size GPU support"],
    specs: ["CPU: Ryzen 9 9900X", "GPU: RTX 5070", "Memory: 64 GB DDR5", "Storage: 2 TB NVMe", "Case: 11 L, walnut panel"],
    tags: ["creative", "work", "compact", "quiet"],
    image: photo("1777138029247-9edd315f95a7"),
    imageAlt: "Small computer case with a wooden panel and visible components",
    priceCents: 179900,
    stock: 7,
  },
  {
    slug: "echo-cardioid",
    name: "Echo Cardioid",
    category: "STREAMING",
    tagline: "Your voice, minus the room.",
    description:
      "A USB-C condenser mic with a tight cardioid pattern, so it hears you and not the keyboard. Tap the top to mute; the light ring turns red so you know.",
    highlights: ["Cardioid condenser", "Tap-to-mute", "24-bit / 96 kHz USB-C", "Headphone jack, zero latency"],
    specs: ["Capsule: 25 mm condenser", "Pattern: cardioid", "Resolution: 24-bit / 96 kHz", "Connection: USB-C", "Mount: 5/8\" thread, shock mount included"],
    tags: ["streaming", "creative", "work"],
    image: photo("1660631228116-b3643559f611"),
    imageAlt: "Black condenser microphone in a shock mount on an arm",
    priceCents: 14900,
    stock: 19,
  },
  {
    slug: "echo-broadcast-kit",
    name: "Echo Broadcast Kit",
    category: "STREAMING",
    tagline: "Mic, arm and pop filter. Ready in ten minutes.",
    description:
      "The Echo Cardioid with a low-profile boom arm that clamps to any desk up to 6 cm thick, a pop filter and a braided cable that routes through the arm. Everything you need to start a podcast.",
    highlights: ["Echo Cardioid included", "Low-profile boom arm", "Pop filter + cable routing"],
    specs: ["Arm reach: 80 cm", "Desk clamp: up to 6 cm", "Cable: USB-C, 3 m braided", "In the box: mic, arm, shock mount, pop filter"],
    tags: ["streaming", "creative"],
    image: photo("1590602847861-f357a9332bbc"),
    imageAlt: "Black and silver microphone on a stand",
    priceCents: 21900,
    stock: 0,
  },
];

// Two weeks of past orders, so the admin dashboard looks like a working shop in the demo.
// Items: [slug, variant, qty, plan?]
type SampleItem = readonly [string, string, number, ("none" | "care")?];
type SampleOrder = { name: string; status: "PAID" | "PACKING" | "SHIPPED" | "CANCELLED"; daysAgo: number; items: readonly SampleItem[] };

const o = (name: string, daysAgo: number, items: SampleItem[], status?: SampleOrder["status"]): SampleOrder => ({
  name,
  daysAgo,
  items,
  status: status ?? (daysAgo >= 4 ? "SHIPPED" : daysAgo >= 2 ? "PACKING" : "PAID"),
});

export const sampleOrders: SampleOrder[] = [
  o("Lena Brandt", 13, [["halo-anc", "Graphite", 1], ["drift-buds", "Sage", 1]]),
  o("Tomás Silva", 13, [["glide-air-58", "Black", 1]]),
  o("Marco Rossi", 12, [["pulse-34", "", 1, "care"], ["vector-pro-he", "", 1]]),
  o("Hanna Berg", 11, [["keyframe-75", "Tactile", 1]]),
  o("Priya Nair", 11, [["arc-14-studio", "32 GB · 1 TB", 1, "care"]]),
  o("Jonas Weber", 10, [["echo-cardioid", "", 1], ["halo-studio", "", 1]]),
  o("Chloé Martin", 9, [["canvas-27-4k", "", 1]]),
  o("Ben Carter", 9, [["riot-x3", "", 2]], "CANCELLED"),
  o("Sofia Lindqvist", 8, [["ergo-flow", "", 1], ["keyframe-65-pastel", "", 1]]),
  o("Daniel Kim", 8, [["monolith", "RTX 5070 Ti", 1, "care"]]),
  o("Mia Schulz", 7, [["drift-buds", "Black", 2]]),
  o("Leo Fischer", 7, [["riot-x7-wireless", "", 1], ["glide-pro", "", 1]]),
  o("Emma Dubois", 6, [["halo-anc", "Silver", 1, "care"]]),
  o("Noah Becker", 6, [["vector-tkl", "", 1], ["glide-air-58", "White", 1]]),
  o("Olivia Novak", 5, [["panorama-34", "Gas-spring arm", 1]]),
  o("Lukas Wagner", 5, [["echo-cardioid", "", 1]]),
  o("Ava Rossi", 4, [["keyframe-75", "Silent linear", 1], ["ergo-flow", "", 1]]),
  o("Felix Hoffmann", 4, [["arc-16-blade", "RTX 5070 Ti", 1]]),
  o("Aiko Tanaka", 3, [["cube-sff", "", 1, "care"]]),
  o("Isla Murphy", 3, [["halo-anc", "Graphite", 1]]),
  o("Elias Braun", 2, [["pulse-34", "", 1], ["riot-x7-wireless", "", 1]]),
  o("Sam Okafor", 1, [["glide-air-58", "Black", 1], ["vector-tkl", "", 1]]),
  o("Nora Klein", 1, [["drift-buds", "Sage", 1]]),
  o("Julia Nowak", 0, [["keyframe-75", "Linear", 1], ["panorama-34", "Standard stand", 1, "care"]]),
];

export const sampleEmail = (name: string) => `${name.split(" ")[0].toLowerCase().normalize("NFKD").replace(/[^a-z]/g, "")}@example.com`;
