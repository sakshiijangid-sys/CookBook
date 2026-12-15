import React, { useId } from "react";

export type DishSvgVariant =
  // India
  | "indian-butter-chicken"
  | "indian-biryani"
  | "indian-masala-dosa"
  | "indian-palak-paneer"
  | "indian-chole-bhature"
  | "indian-paneer-tikka"
  // Italy
  | "italian-tagliatelle"
  | "italian-margherita"
  | "italian-carbonara"
  | "italian-risotto"
  | "italian-tiramisu"
  | "italian-gnocchi-pesto"
  // Britain
  | "british-roast"
  | "british-fish-chips"
  | "british-wellington"
  | "british-full-english"
  | "british-sticky-toffee"
  | "british-shepherds-pie"
  // America
  | "american-smash-burger"
  | "american-bbq-ribs"
  | "american-lobster-roll"
  | "american-chicken-waffles"
  | "american-apple-pie"
  | "american-clam-chowder"
  // Spain
  | "spanish-paella"
  | "spanish-patatas-bravas"
  | "spanish-gambas"
  | "spanish-tortilla"
  | "spanish-churros"
  | "spanish-gazpacho"
  // Poland
  | "polish-pierogi"
  | "polish-zurek"
  | "polish-schabowy"
  | "polish-bigos"
  | "polish-paczki"
  | "polish-barszcz"
  // Japan
  | "japan-tonkotsu-ramen"
  | "japan-salmon-sushi"
  | "japan-katsu-curry"
  | "japan-tempura-udon"
  | "japan-takoyaki"
  | "japan-okonomiyaki"
  // Mexico
  | "mexico-tacos-pastor"
  | "mexico-mole-poblano"
  | "mexico-elote-bowl"
  | "mexico-chiles-nogada"
  | "mexico-baja-tacos"
  | "mexico-pozole-rojo"
  // France
  | "france-coq-au-vin"
  | "france-ratatouille"
  | "france-onion-soup"
  | "france-steak-frites"
  | "france-creme-brulee"
  | "france-bouillabaisse"
  // Thailand
  | "thailand-pad-thai"
  | "thailand-green-curry"
  | "thailand-tom-yum"
  | "thailand-mango-rice"
  | "thailand-massaman"
  | "thailand-som-tum";

interface FoodDishSvgProps {
  variant: string;
  alt?: string;
  className?: string;
}

function PlateShell({
  uid,
  rim = "#f5f1e8",
  well = "#fcfaf6",
  rimStroke = "#dfd8ca",
  kind = "plate",
}: {
  uid: string;
  rim?: string;
  well?: string;
  rimStroke?: string;
  kind?: "plate" | "bowl" | "skillet" | "board" | "copper";
}) {
  if (kind === "board") {
    return (
      <g filter={`url(#${uid}-sh)`}>
        <rect x="24" y="42" width="192" height="156" rx="18" fill="#c79b68" stroke="#a67948" strokeWidth="3" />
        <rect x="32" y="50" width="176" height="140" rx="12" fill="#d9b282" opacity="0.55" />
        <line x1="38" y1="78" x2="202" y2="78" stroke="#b38553" strokeWidth="1.2" opacity="0.45" />
        <line x1="38" y1="118" x2="202" y2="118" stroke="#b38553" strokeWidth="1.2" opacity="0.45" />
        <line x1="38" y1="158" x2="202" y2="158" stroke="#b38553" strokeWidth="1.2" opacity="0.45" />
        <rect x="46" y="196" width="22" height="10" rx="3" fill="#94683b" />
        <rect x="172" y="196" width="22" height="10" rx="3" fill="#94683b" />
      </g>
    );
  }
  if (kind === "skillet") {
    return (
      <g filter={`url(#${uid}-sh)`}>
        <path d="M18 104C10 104 6 112 6 120C6 128 10 136 18 136H34V128H19C15 128 13 124 13 120C13 116 15 112 19 112H34V104H18Z" fill="#52525b" />
        <path d="M222 104C230 104 234 112 234 120C234 128 230 136 222 136H206V128H221C225 128 227 124 227 120C227 116 225 112 221 112H206V104H222Z" fill="#52525b" />
        <circle cx="120" cy="120" r="90" fill="#27272a" stroke="#18181b" strokeWidth="4" />
        <circle cx="120" cy="120" r="82" fill="#3f3f46" />
        <circle cx="120" cy="120" r="78" fill={well} />
      </g>
    );
  }
  if (kind === "copper") {
    return (
      <g filter={`url(#${uid}-sh)`}>
        <circle cx="120" cy="120" r="95" fill="#d98a4e" stroke="#b5672c" strokeWidth="3.5" />
        <circle cx="120" cy="120" r="86" fill="#e7a670" />
        <circle cx="120" cy="120" r="79" fill={well} />
      </g>
    );
  }
  if (kind === "bowl") {
    return (
      <g filter={`url(#${uid}-sh)`}>
        <circle cx="120" cy="120" r="92" fill={rim} stroke={rimStroke} strokeWidth="3" />
        <circle cx="120" cy="120" r="81" fill={well} stroke={rimStroke} strokeWidth="1.5" opacity="0.95" />
        <circle cx="120" cy="120" r="74" fill="none" stroke="rgba(15,23,42,0.06)" strokeWidth="5" />
      </g>
    );
  }
  return (
    <g filter={`url(#${uid}-sh)`}>
      <circle cx="120" cy="120" r="96" fill={rim} stroke={rimStroke} strokeWidth="2.5" />
      <circle cx="120" cy="120" r="80" fill={well} stroke="rgba(15,23,42,0.06)" strokeWidth="1.5" />
    </g>
  );
}

function Leaf({ x, y, rot = 0, s = 1, fill = "#4d8b31" }: { x: number; y: number; rot?: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0C5 -8 14 -8 18 0C14 8 5 8 0 0Z" fill={fill} />
      <path d="M2 0H15" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" strokeLinecap="round" />
    </g>
  );
}

function ChiliRing({ x, y, color = "#dc2626" }: { x: number; y: number; color?: string }) {
  return <circle cx={x} cy={y} r="4.5" fill="none" stroke={color} strokeWidth="2.4" />;
}

function LemonWedge({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <path d="M-16 0A16 16 0 0 1 16 0Z" fill="#facc15" stroke="#eab308" strokeWidth="1.5" />
      <path d="M-12 -1.5A12 12 0 0 1 12 -1.5Z" fill="#fef08a" />
      <line x1="0" y1="-1" x2="-7" y2="-10" stroke="#facc15" strokeWidth="1.2" />
      <line x1="0" y1="-1" x2="0" y2="-12" stroke="#facc15" strokeWidth="1.2" />
      <line x1="0" y1="-1" x2="7" y2="-10" stroke="#facc15" strokeWidth="1.2" />
    </g>
  );
}

function renderDishArtwork(variant: string, uid: string): React.ReactNode {
  switch (variant) {
    // ================= INDIA =================
    case "indian-butter-chicken":
      return (
        <>
          <PlateShell uid={uid} rim="#f5f0e4" well="#faf6ee" />
          <path d="M46 118C46 74 86 48 134 56C150 96 146 154 128 190C82 194 46 162 46 118Z" fill="#d97724" />
          <path d="M62 115C68 85 104 72 124 90C136 104 124 152 94 166" fill="none" stroke="#fde68a" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          {[
            [80, 92],
            [102, 114],
            [74, 134],
            [104, 148],
            [90, 74],
          ].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="12" ry="9" transform={`rotate(${i * 25} ${x} ${y})`} fill="#b45309" stroke="#7c2d12" strokeWidth="1" />
          ))}
          {[
            [128, 66],
            [158, 92],
            [154, 136],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x},${y}) rotate(${-18 + i * 26})`}>
              <path d="M-24 -12L26 -4L8 24Z" fill="#f6e3ba" stroke="#c29b59" strokeWidth="1.6" />
              <circle cx="-4" cy="2" r="3" fill="#6b4423" opacity="0.65" />
              <circle cx="8" cy="4" r="2.2" fill="#4d7c0f" />
            </g>
          ))}
          <Leaf x={78} y={108} rot={-20} s={0.95} fill="#2e7d32" />
          <Leaf x={112} y={132} rot={45} s={0.9} fill="#388e3c" />
          <Leaf x={88} y={158} rot={10} s={0.8} fill="#2e7d32" />
        </>
      );

    case "indian-biryani":
      return (
        <>
          <PlateShell uid={uid} kind="copper" well="#e6b655" />
          <circle cx="120" cy="120" r="76" fill="#f7e3a1" />
          {/* Saffron streaks & rice grains */}
          <path d="M68 95Q112 72 162 108M74 142Q118 168 168 134M90 74Q130 112 92 168" fill="none" stroke="#ea580c" strokeWidth="7" strokeLinecap="round" opacity="0.65" />
          {[
            [86, 86],
            [146, 82],
            [116, 152],
            [72, 128],
            [156, 140],
          ].map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx="11" ry="8" fill="#854d0e" />
              <path d={`M${x - 6} ${y - 4}Q${x} ${y - 8} ${x + 7} ${y - 2}`} stroke="#451a03" strokeWidth="2" fill="none" />
            </g>
          ))}
          {/* Halved boiled egg */}
          <g transform="translate(120,114)">
            <ellipse cx="0" cy="0" rx="18" ry="14" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="8" fill="#facc15" />
          </g>
          <Leaf x={135} y={100} rot={-30} s={1} fill="#15803d" />
          <Leaf x={92} y={118} rot={40} s={0.9} fill="#16a34a" />
          <circle cx="110" cy="84" r="3" fill="#fef3c7" />
          <circle cx="148" cy="120" r="3" fill="#fef3c7" />
        </>
      );

    case "indian-masala-dosa":
      return (
        <>
          <PlateShell uid={uid} rim="#e2e8f0" well="#f8fafc" />
          {/* Golden rolled dosa */}
          <path d="M40 144L178 74C192 68 202 82 194 98L64 172C48 178 32 160 40 144Z" fill="#d99b38" stroke="#a16207" strokeWidth="2" />
          <path d="M48 148L178 82" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
          <circle cx="182" cy="88" r="10" fill="#facc15" />
          {/* Chutney katori bowls */}
          <g transform="translate(82,78)">
            <circle r="22" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="2" />
            <circle r="18" fill="#ea580c" />
            <circle cx="-4" cy="-4" r="4" fill="#fed7aa" opacity="0.7" />
          </g>
          <g transform="translate(152,158)">
            <circle r="22" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="2" />
            <circle r="18" fill="#f8fafc" />
            <circle cx="2" cy="-2" r="2" fill="#16a34a" />
            <circle cx="-5" cy="4" r="2" fill="#dc2626" />
          </g>
          <g transform="translate(98,170)">
            <circle r="16" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="2" />
            <circle r="13" fill="#16a34a" />
          </g>
        </>
      );

    case "indian-palak-paneer":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#f3efe6" well="#2d6a3e" />
          <path d="M72 95Q120 75 162 115Q130 165 80 142" fill="none" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          {[
            [88, 92],
            [132, 92],
            [114, 120],
            [82, 134],
            [144, 132],
            [116, 152],
          ].map(([x, y], i) => (
            <rect key={i} x={x - 10} y={y - 10} width="20" height="20" rx="4" transform={`rotate(${i * 15} ${x} ${y})`} fill="#fefce8" stroke="#ca8a04" strokeWidth="1.2" />
          ))}
          <ChiliRing x={102} y={104} color="#ef4444" />
          <ChiliRing x={136} y={118} color="#ef4444" />
        </>
      );

    case "indian-chole-bhature":
      return (
        <>
          <PlateShell uid={uid} rim="#e7e5e4" well="#fafaf9" />
          {/* Two golden puffed bhaturas */}
          <ellipse cx="90" cy="144" rx="44" ry="30" transform="rotate(-14 90 144)" fill="#e8b85c" stroke="#b45309" strokeWidth="2" />
          <ellipse cx="86" cy="138" rx="30" ry="18" transform="rotate(-14 86 138)" fill="#f6d58e" opacity="0.7" />
          {/* Spiced chickpea bowl */}
          <g transform="translate(148,96)">
            <circle r="38" fill="#d6d3d1" stroke="#a8a29e" strokeWidth="2" />
            <circle r="33" fill="#9a3412" />
            {[
              [-12, -10],
              [6, -14],
              [14, 4],
              [-4, 12],
              [-16, 8],
              [2, -2],
              [12, -8],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="6.5" fill="#d97706" stroke="#7c2d12" strokeWidth="1" />
            ))}
            <Leaf x={-6} y={-6} rot={25} s={0.75} fill="#22c55e" />
          </g>
          {/* Pickled red onion rings & green chili */}
          <circle cx="152" cy="164" r="10" fill="none" stroke="#be185d" strokeWidth="3.5" />
          <circle cx="164" cy="156" r="8" fill="none" stroke="#db2777" strokeWidth="3" />
        </>
      );

    // ================= ITALY =================
    case "italian-tagliatelle":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#ece6da" well="#d96b27" />
          {/* Pasta nest */}
          <circle cx="120" cy="120" r="64" fill="#f7cf6d" />
          <g fill="none" stroke="#d97706" strokeWidth="3.5" opacity="0.75">
            <circle cx="120" cy="120" r="54" strokeDasharray="34 12" />
            <circle cx="120" cy="120" r="44" strokeDasharray="24 14" />
            <circle cx="120" cy="120" r="34" strokeDasharray="20 10" />
          </g>
          {/* Cherry tomatoes */}
          {[
            [82, 82],
            [156, 86],
            [162, 138],
            [78, 152],
            [118, 170],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="9" fill="#dc2626" stroke="#991b1b" strokeWidth="1.2" />
          ))}
          {/* Burrata center */}
          <circle cx="120" cy="118" r="24" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.8" />
          <path d="M110 112Q120 120 130 112M114 124Q122 116 128 126" fill="none" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          <Leaf x={92} y={96} rot={-35} s={1.15} fill="#15803d" />
          <Leaf x={136} y={94} rot={25} s={1.15} fill="#16a34a" />
          <Leaf x={86} y={142} rot={40} s={1.05} fill="#15803d" />
        </>
      );

    case "italian-margherita":
      return (
        <>
          <PlateShell uid={uid} rim="#e7e5e4" well="#f5f5f4" />
          {/* Wood-fired crust */}
          <circle cx="120" cy="120" r="82" fill="#e0a958" stroke="#92400e" strokeWidth="3" />
          <circle cx="120" cy="120" r="68" fill="#dc2626" />
          {/* Char blisters */}
          {[
            [62, 74],
            [178, 84],
            [164, 178],
            [56, 156],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="6" fill="#451a03" opacity="0.65" />
          ))}
          {/* Mozzarella pools */}
          {[
            [92, 92, 16],
            [146, 94, 15],
            [148, 144, 17],
            [94, 146, 15],
            [120, 118, 14],
          ].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r} ry={r - 3} transform={`rotate(${i * 30} ${x} ${y})`} fill="#fefce8" />
          ))}
          {/* Slice dividers */}
          <line x1="120" y1="38" x2="120" y2="202" stroke="rgba(120,53,15,0.28)" strokeWidth="1.5" />
          <line x1="38" y1="120" x2="202" y2="120" stroke="rgba(120,53,15,0.28)" strokeWidth="1.5" />
          <Leaf x={108} y={108} rot={-20} s={1} fill="#16a34a" />
          <Leaf x={132} y={136} rot={40} s={1} fill="#15803d" />
          <Leaf x={82} y={120} rot={15} s={0.9} fill="#16a34a" />
        </>
      );

    case "italian-carbonara":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#f8fafc" well="#fef08a" />
          <circle cx="120" cy="120" r="64" fill="#fde047" />
          <g fill="none" stroke="#eab308" strokeWidth="4">
            <circle cx="120" cy="120" r="52" strokeDasharray="36 10" />
            <circle cx="120" cy="120" r="38" strokeDasharray="24 12" />
            <circle cx="120" cy="120" r="24" strokeDasharray="18 8" />
          </g>
          {/* Crisp guanciale */}
          {[
            [90, 96],
            [142, 92],
            [102, 146],
            [146, 138],
            [122, 82],
          ].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="12" height="7" rx="2" transform={`rotate(${i * 35} ${x} ${y})`} fill="#991b1b" />
          ))}
          {/* Black pepper specks */}
          {[
            [110, 114],
            [128, 122],
            [118, 132],
            [104, 126],
            [134, 110],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.2" fill="#1e293b" />
          ))}
        </>
      );

    case "italian-risotto":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#f1f5f9" well="#facc15" />
          <circle cx="120" cy="120" r="62" fill="#fef08a" />
          {/* Cream swirl & herbs */}
          <path d="M88 120A32 32 0 1 1 152 120A22 22 0 1 1 108 120" fill="none" stroke="#eab308" strokeWidth="4" strokeLinecap="round" />
          <circle cx="120" cy="120" r="14" fill="#d97706" opacity="0.35" />
          <Leaf x={108} y={108} rot={-25} s={1} fill="#15803d" />
          <Leaf x={126} y={124} rot={30} s={0.95} fill="#16a34a" />
        </>
      );

    case "italian-tiramisu":
      return (
        <>
          <PlateShell uid={uid} rim="#f8fafc" well="#ffffff" />
          <rect x="64" y="64" width="112" height="112" rx="16" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <rect x="70" y="70" width="100" height="100" rx="12" fill="#6b3e26" />
          {[
            [92, 92],
            [138, 92],
            [116, 118],
            [88, 146],
            [146, 146],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="14" fill="#fffbeb" opacity="0.92" />
          ))}
          <circle cx="120" cy="120" r="32" fill="#451a03" opacity="0.22" />
          <Leaf x={148} y={76} rot={-35} s={0.95} fill="#16a34a" />
        </>
      );

    // ================= BRITAIN =================
    case "british-roast":
      return (
        <>
          <PlateShell uid={uid} rim="#cbd5e1" well="#e2e8f0" />
          {/* Yorkshire pudding */}
          <g transform="translate(96,92)">
            <circle r="34" fill="#c2803a" stroke="#7c2d12" strokeWidth="2" />
            <circle r="18" fill="#fef3c7" />
          </g>
          {/* Roast beef slices */}
          <ellipse cx="144" cy="146" rx="34" ry="22" transform="rotate(-24 144 146)" fill="#9f1239" stroke="#7f1d1d" strokeWidth="4" />
          <ellipse cx="136" cy="156" rx="28" ry="18" transform="rotate(-24 136 156)" fill="#be123c" stroke="#7f1d1d" strokeWidth="3" />
          {/* Roast potatoes */}
          {[
            [156, 86],
            [176, 108],
            [164, 128],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="13" fill="#eab308" stroke="#a16207" strokeWidth="1.5" />
          ))}
          {/* Carrots */}
          <rect x="54" y="138" width="44" height="10" rx="5" transform="rotate(32 54 138)" fill="#f97316" />
          <rect x="64" y="128" width="42" height="9" rx="4.5" transform="rotate(32 64 128)" fill="#fb923c" />
          <Leaf x={146} y={96} rot={-20} s={0.85} fill="#15803d" />
        </>
      );

    case "british-fish-chips":
      return (
        <>
          <PlateShell uid={uid} rim="#f1f5f9" well="#ffffff" />
          {/* Golden battered cod fillet */}
          <path d="M52 126C62 84 128 66 176 92C190 102 184 132 156 142C118 156 64 160 52 126Z" fill="#d97706" stroke="#92400e" strokeWidth="2" />
          <path d="M72 118C98 94 140 88 164 102" fill="none" stroke="#fde68a" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          {/* Thick chips */}
          {[
            [70, 156, 15],
            [86, 166, -10],
            [108, 158, 22],
            [126, 168, -18],
            [144, 154, 8],
          ].map(([x, y, r], i) => (
            <rect key={i} x={x} y={y} width="32" height="10" rx="3" transform={`rotate(${r} ${x} ${y})`} fill="#facc15" stroke="#ca8a04" strokeWidth="1.2" />
          ))}
          {/* Mushy peas cup */}
          <circle cx="164" cy="148" r="20" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <LemonWedge x={76} y={84} rot={-25} />
        </>
      );

    case "british-wellington":
      return (
        <>
          <PlateShell uid={uid} rim="#e7e5e4" well="#fafaf9" />
          {/* Pastry slice */}
          <rect x="66" y="76" width="108" height="86" rx="22" fill="#d97706" stroke="#92400e" strokeWidth="2.5" />
          <rect x="78" y="88" width="84" height="62" rx="16" fill="#451a03" />
          <ellipse cx="120" cy="119" rx="32" ry="22" fill="#be123c" />
          <Leaf x={78} y={162} rot={-15} s={1} fill="#15803d" />
          <Leaf x={152} y={76} rot={30} s={0.95} fill="#16a34a" />
        </>
      );

    case "british-full-english":
      return (
        <>
          <PlateShell uid={uid} rim="#f8fafc" well="#ffffff" />
          {/* Baked beans */}
          <circle cx="84" cy="146" r="28" fill="#dc2626" />
          {/* Fried eggs */}
          <g transform="translate(92,88)">
            <ellipse rx="24" ry="20" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
            <circle cx="2" cy="0" r="9" fill="#facc15" />
          </g>
          {/* Sausages */}
          <rect x="132" y="76" width="48" height="14" rx="7" transform="rotate(24 132 76)" fill="#9a3412" />
          <rect x="128" y="98" width="48" height="14" rx="7" transform="rotate(20 128 98)" fill="#7c2d12" />
          {/* Grilled tomato & toast */}
          <circle cx="156" cy="146" r="16" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
          <polygon points="56,110 86,86 86,126" fill="#d97706" />
        </>
      );

    case "british-sticky-toffee":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#fef3c7" well="#fde68a" />
          <circle cx="120" cy="120" r="42" fill="#78350f" />
          <path d="M90 108Q120 82 150 108Q144 148 120 154Q96 148 90 108Z" fill="#b45309" opacity="0.85" />
          <circle cx="120" cy="118" r="16" fill="#fffbeb" />
        </>
      );

    // ================= AMERICA =================
    case "american-smash-burger":
      return (
        <>
          <PlateShell uid={uid} rim="#334155" well="#475569" rimStroke="#1e293b" />
          {/* Burger */}
          <g transform="translate(98,108)">
            <circle r="44" fill="#16a34a" opacity="0.85" />
            <circle r="40" fill="#facc15" />
            <circle r="36" fill="#9a3412" stroke="#451a03" strokeWidth="2" />
            <circle cx="-4" cy="-3" r="32" fill="#b45309" />
            {[
              [-14, -12],
              [6, -14],
              [-2, 4],
              [14, 2],
              [-12, 12],
            ].map(([sx, sy], i) => (
              <ellipse key={i} cx={sx} cy={sy} rx="2.5" ry="1.4" fill="#fef3c7" />
            ))}
          </g>
          {/* Fries */}
          {[
            [144, 68, 12],
            [154, 78, 22],
            [162, 92, 6],
            [150, 108, 18],
            [164, 122, -8],
          ].map(([x, y, r], i) => (
            <rect key={i} x={x} y={y} width="38" height="9" rx="3" transform={`rotate(${r} ${x} ${y})`} fill="#facc15" stroke="#ca8a04" strokeWidth="1.2" />
          ))}
          {/* Aioli cup */}
          <circle cx="146" cy="160" r="20" fill="#f1f5f9" />
          <circle cx="146" cy="160" r="16" fill="#fb923c" />
        </>
      );

    case "american-bbq-ribs":
      return (
        <>
          <PlateShell uid={uid} kind="board" />
          {/* Glazed rib rack */}
          <path d="M52 104C58 84 152 72 178 96C190 110 184 148 164 154C122 162 62 152 52 104Z" fill="#7c2d12" stroke="#451a03" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={76 + i * 22} y1={90} x2={72 + i * 22} y2={148} stroke="#451a03" strokeWidth="3" />
          ))}
          {/* Corn cob */}
          <rect x="64" y="156" width="52" height="22" rx="10" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
          {/* Slaw cup */}
          <circle cx="158" cy="164" r="18" fill="#f8fafc" />
          <circle cx="158" cy="164" r="14" fill="#d9f99d" />
        </>
      );

    case "american-lobster-roll":
      return (
        <>
          <PlateShell uid={uid} rim="#e2e8f0" well="#f8fafc" />
          <rect x="58" y="88" width="124" height="52" rx="22" transform="rotate(-12 120 114)" fill="#f3c677" stroke="#b45309" strokeWidth="2" />
          <ellipse cx="120" cy="112" rx="46" ry="18" transform="rotate(-12 120 112)" fill="#ef4444" />
          <ellipse cx="110" cy="108" rx="14" ry="9" fill="#fca5a5" opacity="0.8" />
          <Leaf x={114} y={102} rot={25} s={0.9} fill="#16a34a" />
          <LemonWedge x={162} y={156} rot={20} />
        </>
      );

    case "american-chicken-waffles":
      return (
        <>
          <PlateShell uid={uid} rim="#fef3c7" well="#ffffff" />
          {/* Golden waffle grid */}
          <circle cx="120" cy="126" r="64" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
          <g fill="#d97706" opacity="0.6">
            <rect x="86" y="92" width="16" height="16" rx="3" />
            <rect x="112" y="92" width="16" height="16" rx="3" />
            <rect x="138" y="92" width="16" height="16" rx="3" />
            <rect x="86" y="118" width="16" height="16" rx="3" />
            <rect x="138" y="118" width="16" height="16" rx="3" />
          </g>
          {/* Crispy chicken */}
          <ellipse cx="118" cy="114" rx="36" ry="22" transform="rotate(-18 118 114)" fill="#9a3412" stroke="#7c2d12" strokeWidth="2" />
          <rect x="108" y="106" width="18" height="18" rx="3" fill="#fef08a" />
        </>
      );

    case "american-apple-pie":
      return (
        <>
          <PlateShell uid={uid} rim="#f8fafc" well="#ffffff" />
          <polygon points="120,56 184,162 56,162" fill="#e0a958" stroke="#92400e" strokeWidth="2" />
          <line x1="94" y1="100" x2="146" y2="100" stroke="#b45309" strokeWidth="5" />
          <line x1="78" y1="128" x2="162" y2="128" stroke="#b45309" strokeWidth="5" />
          <circle cx="132" cy="120" r="22" fill="#fefce8" stroke="#fde68a" strokeWidth="2" />
        </>
      );

    // ================= SPAIN =================
    case "spanish-paella":
      return (
        <>
          <PlateShell uid={uid} kind="skillet" well="#eab308" />
          <circle cx="120" cy="120" r="76" fill="#facc15" />
          {/* Red bell pepper strips */}
          <rect x="74" y="94" width="38" height="8" rx="4" transform="rotate(30 74 94)" fill="#dc2626" />
          <rect x="130" y="138" width="38" height="8" rx="4" transform="rotate(-35 130 138)" fill="#dc2626" />
          {/* Tiger prawns */}
          {[
            [92, 92, 20],
            [146, 94, 110],
            [108, 148, -60],
          ].map(([x, y, rot], i) => (
            <path key={i} d="M-16 0C-16 -12 8 -14 14 0C16 6 10 12 4 10" transform={`translate(${x},${y}) rotate(${rot})`} fill="none" stroke="#ea580c" strokeWidth="9" strokeLinecap="round" />
          ))}
          {/* Mussels */}
          {[
            [122, 68, 10],
            [170, 122, 85],
            [70, 130, -70],
          ].map(([x, y, rot], i) => (
            <g key={i} transform={`translate(${x},${y}) rotate(${rot})`}>
              <ellipse rx="14" ry="8" fill="#1e293b" />
              <ellipse rx="7" ry="4" fill="#fb923c" />
            </g>
          ))}
          <LemonWedge x={156} y={78} rot={40} />
          <LemonWedge x={82} y={162} rot={-135} />
          <Leaf x={118} y={118} rot={15} s={0.95} fill="#15803d" />
        </>
      );

    case "spanish-patatas-bravas":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#fef3c7" well="#ffffff" />
          {[
            [92, 88],
            [132, 84],
            [152, 118],
            [120, 118],
            [82, 126],
            [102, 152],
            [142, 150],
          ].map(([x, y], i) => (
            <rect key={i} x={x - 14} y={y - 12} width="28" height="24" rx="6" transform={`rotate(${i * 22} ${x} ${y})`} fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
          ))}
          <path d="M76 110Q120 92 162 124Q112 162 84 140" fill="none" stroke="#dc2626" strokeWidth="10" strokeLinecap="round" opacity="0.82" />
          <path d="M84 128Q124 104 156 138" fill="none" stroke="#fefce8" strokeWidth="5" strokeLinecap="round" />
          <Leaf x={114} y={114} rot={25} s={0.9} fill="#16a34a" />
        </>
      );

    case "spanish-gambas":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#b45309" well="#f59e0b" rimStroke="#78350f" />
          <circle cx="120" cy="120" r="70" fill="#fde047" opacity="0.55" />
          {[
            [90, 92, 15],
            [146, 94, 110],
            [144, 146, 200],
            [92, 146, -75],
          ].map(([x, y, rot], i) => (
            <path key={i} d="M-16 0C-16 -12 8 -14 14 0C16 6 10 12 4 10" transform={`translate(${x},${y}) rotate(${rot})`} fill="none" stroke="#ea580c" strokeWidth="10" strokeLinecap="round" />
          ))}
          <ChiliRing x={120} y={118} color="#dc2626" />
          <ChiliRing x={112} y={132} color="#dc2626" />
          <Leaf x={124} y={102} rot={-30} s={0.95} fill="#15803d" />
        </>
      );

    case "spanish-tortilla":
      return (
        <>
          <PlateShell uid={uid} rim="#f8fafc" well="#ffffff" />
          <circle cx="120" cy="120" r="74" fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
          <line x1="120" y1="46" x2="120" y2="194" stroke="#eab308" strokeWidth="2" />
          <line x1="46" y1="120" x2="194" y2="120" stroke="#eab308" strokeWidth="2" />
          <Leaf x={112} y={110} rot={-20} s={1} fill="#16a34a" />
          <circle cx="88" cy="88" r="7" fill="#dc2626" />
          <circle cx="152" cy="148" r="7" fill="#dc2626" />
        </>
      );

    case "spanish-churros":
      return (
        <>
          <PlateShell uid={uid} rim="#e7e5e4" well="#fafaf9" />
          {[
            [70, 74, 34],
            [86, 66, 38],
            [104, 62, 42],
            [62, 92, 30],
          ].map(([x, y, r], i) => (
            <rect key={i} x={x} y={y} width="98" height="14" rx="7" transform={`rotate(${r} ${x} ${y})`} fill="#d97706" stroke="#92400e" strokeWidth="1.5" />
          ))}
          <circle cx="162" cy="154" r="28" fill="#e2e8f0" />
          <circle cx="162" cy="154" r="23" fill="#451a03" />
        </>
      );

    // ================= POLAND =================
    case "polish-pierogi":
      return (
        <>
          <PlateShell uid={uid} rim="#e6e1d6" well="#f7f4ec" />
          {/* Sour cream swoosh */}
          <path d="M138 74C178 96 180 152 140 174C158 144 156 102 138 74Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
          {/* Golden crescent pierogi */}
          {[
            [84, 86, -24],
            [118, 88, 12],
            [76, 122, -10],
            [114, 124, 24],
            [86, 158, 18],
            [122, 162, -18],
          ].map(([x, y, rot], i) => (
            <g key={i} transform={`translate(${x},${y}) rotate(${rot})`}>
              <path d="M-22 6A22 18 0 0 1 22 6Z" fill="#eab308" stroke="#a16207" strokeWidth="1.5" />
              <ellipse cx="-2" cy="-2" rx="10" ry="4" fill="#92400e" opacity="0.65" />
            </g>
          ))}
          <Leaf x={144} y={96} rot={40} s={0.9} fill="#15803d" />
          <Leaf x={148} y={142} rot={-30} s={0.9} fill="#16a34a" />
        </>
      );

    case "polish-zurek":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#92400e" well="#e7e0c8" rimStroke="#78350f" />
          <ellipse cx="98" cy="112" rx="18" ry="13" fill="#ffffff" />
          <circle cx="98" cy="112" r="8" fill="#facc15" />
          <circle cx="140" cy="100" r="14" fill="#d6c2a8" stroke="#a8a29e" strokeWidth="1.5" />
          <circle cx="144" cy="138" r="14" fill="#d6c2a8" stroke="#a8a29e" strokeWidth="1.5" />
          <Leaf x={108} y={146} rot={-20} s={0.95} fill="#15803d" />
        </>
      );

    case "polish-schabowy":
      return (
        <>
          <PlateShell uid={uid} rim="#f1f5f9" well="#ffffff" />
          <ellipse cx="96" cy="116" rx="44" ry="34" transform="rotate(-15 96 116)" fill="#d97706" stroke="#92400e" strokeWidth="2" />
          <circle cx="152" cy="96" r="24" fill="#fef3c7" />
          <circle cx="150" cy="148" r="24" fill="#9f1239" />
          <Leaf x={144} y={92} rot={20} s={0.9} fill="#16a34a" />
        </>
      );

    case "polish-bigos":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#d6d3d1" well="#9a3412" />
          <path d="M74 106Q118 82 162 114M76 138Q124 166 164 130" fill="none" stroke="#eab308" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
          <circle cx="98" cy="102" r="10" fill="#7c2d12" />
          <circle cx="140" cy="128" r="11" fill="#b91c1c" />
          <circle cx="110" cy="142" r="9" fill="#451a03" />
        </>
      );

    case "polish-paczki":
      return (
        <>
          <PlateShell uid={uid} rim="#f8fafc" well="#ffffff" />
          {[
            [92, 96],
            [148, 98],
            [120, 146],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x},${y})`}>
              <circle r="30" fill="#d97706" stroke="#92400e" strokeWidth="2" />
              <circle r="14" fill="#fefce8" opacity="0.65" />
              <circle cx="4" cy="-4" r="5" fill="#e11d48" />
            </g>
          ))}
        </>
      );

    // ================= JAPAN =================
    case "japan-tonkotsu-ramen":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#1e293b" well="#fef3c7" rimStroke="#0f172a" />
          {/* Noodles */}
          <path d="M68 134Q110 112 152 142M76 152Q120 128 164 156" fill="none" stroke="#eab308" strokeWidth="5" strokeLinecap="round" />
          {/* Chashu pork */}
          <circle cx="92" cy="96" r="22" fill="#b45309" stroke="#7c2d12" strokeWidth="2" />
          <circle cx="92" cy="96" r="12" fill="#fed7aa" opacity="0.65" />
          {/* Ajitama egg */}
          <g transform="translate(148,104)">
            <ellipse rx="18" ry="14" fill="#ffffff" />
            <circle r="8.5" fill="#f97316" />
          </g>
          {/* Nori */}
          <rect x="132" y="54" width="32" height="24" rx="3" transform="rotate(14 132 54)" fill="#14532d" />
          {/* Narutomaki */}
          <circle cx="116" cy="144" r="11" fill="#ffffff" stroke="#f43f5e" strokeWidth="2" />
          <Leaf x={110} y={114} rot={-30} s={0.85} fill="#16a34a" />
        </>
      );

    case "japan-salmon-sushi":
      return (
        <>
          <PlateShell uid={uid} kind="board" />
          {/* Nigiri */}
          {[76, 114, 152].map((y, i) => (
            <g key={i} transform={`translate(76,${y})`}>
              <rect x="-24" y="-12" width="48" height="24" rx="10" fill="#f97316" />
              <line x1="-14" y1="-10" x2="10" y2="10" stroke="#fed7aa" strokeWidth="2" opacity="0.7" />
            </g>
          ))}
          {/* Maki */}
          {[82, 120, 158].map((y, i) => (
            <g key={i} transform={`translate(154,${y})`}>
              <circle r="15" fill="#14532d" />
              <circle r="12" fill="#ffffff" />
              <circle r="6" fill={i === 1 ? "#22c55e" : "#ef4444"} />
            </g>
          ))}
          <circle cx="116" cy="166" r="9" fill="#84cc16" />
        </>
      );

    case "japan-katsu-curry":
      return (
        <>
          <PlateShell uid={uid} rim="#f8fafc" well="#ffffff" />
          <path d="M46 116A74 74 0 0 1 194 116Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
          <path d="M46 116A74 74 0 0 0 194 116Z" fill="#78350f" />
          {/* Sliced crispy katsu */}
          {[82, 98, 114, 130, 146].map((x, i) => (
            <rect key={i} x={x} y="102" width="13" height="36" rx="4" fill="#d97706" stroke="#92400e" strokeWidth="1.5" />
          ))}
        </>
      );

    case "japan-tempura-udon":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#334155" well="#fef08a" rimStroke="#1e293b" />
          <path d="M64 116Q120 96 176 118M70 138Q120 158 170 136" fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
          <rect x="74" y="76" width="84" height="22" rx="11" transform="rotate(-14 74 76)" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
          <Leaf x={144} y={132} rot={20} s={0.9} fill="#16a34a" />
        </>
      );

    case "japan-takoyaki":
      return (
        <>
          <PlateShell uid={uid} kind="board" />
          {[
            [74, 90],
            [120, 90],
            [166, 90],
            [74, 146],
            [120, 146],
            [166, 146],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x},${y})`}>
              <circle r="21" fill="#d97706" stroke="#92400e" strokeWidth="1.5" />
              <path d="M-12 -8Q0 -16 12 -8" fill="none" stroke="#451a03" strokeWidth="7" strokeLinecap="round" />
              <path d="M-10 -2L10 2" stroke="#fefce8" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          ))}
        </>
      );

    // ================= MEXICO =================
    case "mexico-tacos-pastor":
      return (
        <>
          <PlateShell uid={uid} rim="#c2410c" well="#fff7ed" rimStroke="#9a3412" />
          {[78, 120, 162].map((y, i) => (
            <g key={i} transform={`translate(106,${y}) rotate(${-8 + i * 8})`}>
              <rect x="-46" y="-14" width="92" height="28" rx="14" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
              <ellipse cx="0" cy="0" rx="34" ry="8" fill="#b91c1c" />
              <circle cx="-14" cy="-2" r="4" fill="#facc15" />
              <circle cx="12" cy="1" r="4" fill="#facc15" />
              <Leaf x={-4} y={-2} rot={15} s={0.75} fill="#16a34a" />
            </g>
          ))}
          <circle cx="166" cy="154" r="18" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <LemonWedge x={164} y={84} rot={30} />
        </>
      );

    case "mexico-mole-poblano":
      return (
        <>
          <PlateShell uid={uid} rim="#f8fafc" well="#faf5ff" />
          <ellipse cx="110" cy="118" rx="48" ry="34" fill="#451a03" />
          {[
            [92, 108],
            [116, 114],
            [102, 130],
            [130, 124],
          ].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="2.5" ry="1.4" fill="#fef3c7" />
          ))}
          <circle cx="158" cy="148" r="24" fill="#fb923c" />
        </>
      );

    case "mexico-elote-bowl":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#e7e5e4" well="#facc15" />
          {[
            [88, 92],
            [126, 86],
            [154, 118],
            [124, 148],
            [86, 138],
            [116, 118],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="10" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.2" />
          ))}
          <path d="M84 114Q120 90 156 122" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
          <ChiliRing x={136} y={102} color="#dc2626" />
          <Leaf x={100} y={132} rot={-20} s={0.95} fill="#16a34a" />
        </>
      );

    case "mexico-chiles-nogada":
      return (
        <>
          <PlateShell uid={uid} rim="#f8fafc" well="#ffffff" />
          <ellipse cx="120" cy="120" rx="58" ry="30" transform="rotate(-18 120 120)" fill="#166534" />
          <ellipse cx="120" cy="120" rx="44" ry="22" transform="rotate(-18 120 120)" fill="#fefce8" />
          {[
            [104, 114],
            [126, 108],
            [138, 122],
            [114, 130],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4" fill="#e11d48" />
          ))}
          <Leaf x={92} y={120} rot={-25} s={0.9} fill="#16a34a" />
        </>
      );

    case "mexico-baja-tacos":
      return (
        <>
          <PlateShell uid={uid} rim="#fef3c7" well="#ffffff" />
          {[88, 142].map((y, i) => (
            <g key={i} transform={`translate(116,${y}) rotate(${i === 0 ? -8 : 8})`}>
              <rect x="-50" y="-16" width="100" height="32" rx="16" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
              <rect x="-36" y="-8" width="72" height="16" rx="8" fill="#d97706" />
              <path d="M-28 0L28 0" stroke="#9333ea" strokeWidth="5" strokeLinecap="round" />
              <path d="M-24 -3Q0 6 24 -3" fill="none" stroke="#fb923c" strokeWidth="3" />
            </g>
          ))}
          <LemonWedge x={166} y={158} rot={18} />
        </>
      );

    // ================= FRANCE =================
    case "france-coq-au-vin":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#f8fafc" well="#7f1d1d" />
          <ellipse cx="110" cy="112" rx="34" ry="24" transform="rotate(-14 110 112)" fill="#9a3412" stroke="#451a03" strokeWidth="2" />
          {[
            [154, 96],
            [152, 136],
            [86, 152],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="11" fill="#e7e5e4" />
          ))}
          <Leaf x={126} y={136} rot={30} s={1} fill="#15803d" />
        </>
      );

    case "france-ratatouille":
      return (
        <>
          <PlateShell uid={uid} kind="skillet" well="#dc2626" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
            const ang = (i * 30 * Math.PI) / 180;
            const x = 120 + Math.cos(ang) * 44;
            const y = 120 + Math.sin(ang) * 44;
            const colors = ["#dc2626", "#16a34a", "#facc15", "#7e22ce"];
            return <circle key={i} cx={x} cy={y} r="18" fill={colors[i % 4]} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />;
          })}
          <circle cx="120" cy="120" r="22" fill="#facc15" />
          <Leaf x={112} y={114} rot={-20} s={0.95} fill="#15803d" />
        </>
      );

    case "france-onion-soup":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#fef3c7" well="#92400e" />
          <circle cx="120" cy="120" r="56" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
          <ellipse cx="110" cy="112" rx="22" ry="14" fill="#d97706" opacity="0.55" />
          <ellipse cx="136" cy="134" rx="16" ry="10" fill="#78350f" opacity="0.5" />
          <Leaf x={116} y={118} rot={18} s={0.9} fill="#15803d" />
        </>
      );

    case "france-steak-frites":
      return (
        <>
          <PlateShell uid={uid} rim="#f8fafc" well="#ffffff" />
          {[74, 90, 106, 122].map((y, i) => (
            <rect key={i} x="62" y={y} width="72" height="12" rx="4" transform="rotate(-12 96 100)" fill="#7f1d1d" stroke="#be123c" strokeWidth="1.5" />
          ))}
          <circle cx="102" cy="108" r="10" fill="#fef08a" />
          {[
            [144, 80, 14],
            [156, 94, 24],
            [150, 114, 8],
            [162, 128, 18],
          ].map(([x, y, r], i) => (
            <rect key={i} x={x} y={y} width="38" height="7" rx="3" transform={`rotate(${r} ${x} ${y})`} fill="#facc15" />
          ))}
        </>
      );

    case "france-creme-brulee":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#f8fafc" well="#d97706" />
          <circle cx="120" cy="120" r="68" fill="#92400e" />
          <path d="M74 96Q120 72 162 110Q138 156 82 146Z" fill="#d97706" />
          <circle cx="116" cy="116" r="7" fill="#be123c" />
          <circle cx="132" cy="122" r="6" fill="#be123c" />
          <Leaf x={122} y={102} rot={-30} s={0.9} fill="#16a34a" />
        </>
      );

    // ================= THAILAND =================
    case "thailand-pad-thai":
      return (
        <>
          <PlateShell uid={uid} rim="#d1fae5" well="#ecfdf5" rimStroke="#a7f3d0" />
          <circle cx="118" cy="120" r="62" fill="#f59e0b" opacity="0.88" />
          <path d="M72 96Q124 72 164 114M68 138Q114 166 158 134" fill="none" stroke="#fef3c7" strokeWidth="4" strokeLinecap="round" />
          <path d="M84 94C84 82 108 80 114 94" fill="none" stroke="#ea580c" strokeWidth="9" strokeLinecap="round" />
          <path d="M126 142C126 130 150 128 156 142" fill="none" stroke="#ea580c" strokeWidth="9" strokeLinecap="round" />
          <rect x="92" y="122" width="14" height="14" rx="3" fill="#fef3c7" />
          <rect x="128" y="102" width="14" height="14" rx="3" fill="#fef3c7" />
          <LemonWedge x={162} y={154} rot={25} />
          <ChiliRing x={108} y={106} color="#dc2626" />
          <Leaf x={116} y={120} rot={-20} s={0.9} fill="#15803d" />
        </>
      );

    case "thailand-green-curry":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#f8fafc" well="#84cc16" />
          <circle cx="102" cy="100" r="12" fill="#4d7c0f" />
          <circle cx="144" cy="104" r="10" fill="#fef3c7" />
          <circle cx="136" cy="144" r="12" fill="#4d7c0f" />
          <ChiliRing x={114} y={122} color="#dc2626" />
          <Leaf x={92} y={134} rot={30} s={1} fill="#15803d" />
          <Leaf x={128} y={90} rot={-25} s={0.95} fill="#16a34a" />
        </>
      );

    case "thailand-tom-yum":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#e2e8f0" well="#ea580c" />
          {[
            [92, 92, 20],
            [144, 96, 120],
            [114, 148, -50],
          ].map(([x, y, rot], i) => (
            <path key={i} d="M-15 0C-15 -11 8 -13 13 0" transform={`translate(${x},${y}) rotate(${rot})`} fill="none" stroke="#fca5a5" strokeWidth="9" strokeLinecap="round" />
          ))}
          <circle cx="122" cy="112" r="9" fill="#fef3c7" />
          <Leaf x={98} y={126} rot={-25} s={1} fill="#16a34a" />
        </>
      );

    case "thailand-mango-rice":
      return (
        <>
          <PlateShell uid={uid} rim="#e0f2fe" well="#ffffff" />
          <circle cx="94" cy="114" r="34" fill="#fefce8" stroke="#e2e8f0" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={146 + i * 3} cy={98 + i * 16} rx="28" ry="10" transform={`rotate(-18 ${146 + i * 3} ${98 + i * 16})`} fill="#facc15" stroke="#eab308" strokeWidth="1" />
          ))}
          <Leaf x={86} y={96} rot={-20} s={0.9} fill="#16a34a" />
        </>
      );

    case "indian-paneer-tikka":
      return (
        <>
          <PlateShell uid={uid} kind="copper" well="#faf5ea" />
          {/* Mint chutney katori */}
          <circle cx="158" cy="148" r="22" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1.8" />
          <circle cx="158" cy="148" r="18" fill="#15803d" />
          {/* Charred skewers */}
          <line x1="60" y1="74" x2="174" y2="122" stroke="#78716c" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="56" y1="128" x2="146" y2="174" stroke="#78716c" strokeWidth="2.6" strokeLinecap="round" />
          {[
            [82, 84],
            [114, 98],
            [144, 110],
            [78, 138],
            [108, 154],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x},${y}) rotate(${i % 2 === 0 ? 22 : -14})`}>
              <rect x="-12" y="-11" width="24" height="22" rx="4" fill="#ea580c" stroke="#9a3412" strokeWidth="1.2" />
              <rect x="-6" y="-5" width="12" height="10" rx="2" fill="#fde68a" opacity="0.6" />
              <circle cx="-13" cy="0" r="5" fill="#16a34a" />
              <circle cx="13" cy="0" r="5" fill="#dc2626" />
            </g>
          ))}
          <LemonWedge x={162} y={76} rot={28} />
          <Leaf x={92} y={118} rot={-22} s={0.95} fill="#22c55e" />
        </>
      );

    case "italian-gnocchi-pesto":
      return (
        <>
          <PlateShell uid={uid} rim="#f5f0e4" well="#fffdf8" />
          <circle cx="120" cy="120" r="58" fill="#4d7c0f" opacity="0.24" />
          {[
            [92, 92, 18],
            [126, 86, -12],
            [148, 108, 25],
            [84, 122, -25],
            [114, 118, 10],
            [144, 138, -18],
            [98, 146, 20],
            [126, 148, -8],
          ].map(([x, y, rot], i) => (
            <g key={i} transform={`translate(${x},${y}) rotate(${rot})`}>
              <ellipse cx="0" cy="0" rx="14" ry="9" fill="#fde68a" stroke="#ca8a04" strokeWidth="1.2" />
              <ellipse cx="0" cy="0" rx="12" ry="7" fill="#65a30d" opacity="0.72" />
              <line x1="-6" y1="-5" x2="-6" y2="5" stroke="#365314" strokeWidth="1" opacity="0.55" />
              <line x1="0" y1="-6" x2="0" y2="6" stroke="#365314" strokeWidth="1" opacity="0.55" />
              <line x1="6" y1="-5" x2="6" y2="5" stroke="#365314" strokeWidth="1" opacity="0.55" />
            </g>
          ))}
          {[
            [102, 104],
            [138, 122],
            [110, 136],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="7" fill="#dc2626" />
          ))}
          <Leaf x={118} y={96} rot={-20} s={1.05} fill="#15803d" />
          <Leaf x={128} y={130} rot={38} s={0.95} fill="#16a34a" />
        </>
      );

    case "british-shepherds-pie":
      return (
        <>
          <PlateShell uid={uid} kind="skillet" well="#7c2d12" />
          <circle cx="120" cy="120" r="72" fill="#fde68a" stroke="#d97706" strokeWidth="2.5" />
          <path d="M62 110Q90 88 120 110T176 110M64 134Q92 112 120 134T174 134M76 88Q104 72 132 88T162 88" fill="none" stroke="#d97706" strokeWidth="3.2" strokeLinecap="round" opacity="0.75" />
          {[
            [92, 96],
            [140, 104],
            [104, 146],
            [144, 140],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4" fill="#16a34a" />
          ))}
          <Leaf x={116} y={118} rot={-18} s={0.95} fill="#15803d" />
          <Leaf x={126} y={122} rot={34} s={0.9} fill="#22c55e" />
        </>
      );

    case "american-clam-chowder":
      return (
        <>
          <PlateShell uid={uid} rim="#f5f0e4" well="#faf6ee" />
          {/* Sourdough bread bowl */}
          <circle cx="120" cy="120" r="74" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
          <circle cx="120" cy="120" r="64" fill="#d97706" />
          <circle cx="120" cy="120" r="52" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
          {[
            [102, 104],
            [134, 108],
            [112, 134],
          ].map(([x, y], i) => (
            <rect key={i} x={x - 5} y={y - 4} width="10" height="8" rx="2" fill="#fde68a" stroke="#ca8a04" strokeWidth="0.9" />
          ))}
          {[
            [124, 96],
            [98, 126],
            [138, 130],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.5" fill="#991b1b" />
          ))}
          <circle cx="118" cy="118" r="5" fill="#fffbeb" stroke="#e5e7eb" strokeWidth="1" />
          <Leaf x={114} y={114} rot={25} s={0.85} fill="#16a34a" />
        </>
      );

    case "spanish-gazpacho":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#faf5eb" well="#dc2626" />
          <circle cx="120" cy="120" r="72" fill="#ef4444" />
          <path d="M78 112Q120 78 158 118Q126 164 84 136" fill="none" stroke="#a3e635" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
          {[
            [104, 100],
            [134, 108],
            [118, 136],
          ].map(([x, y], i) => (
            <rect key={i} x={x - 5} y={y - 5} width="10" height="10" rx="2" fill="#fde68a" stroke="#ca8a04" strokeWidth="1" />
          ))}
          {[
            [94, 126],
            [140, 132],
          ].map(([x, y], i) => (
            <rect key={i} x={x - 4} y={y - 4} width="8" height="8" rx="2" fill="#16a34a" />
          ))}
          <Leaf x={114} y={116} rot={-18} s={0.95} fill="#15803d" />
        </>
      );

    case "polish-barszcz":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#f8fafc" well="#881337" />
          <circle cx="120" cy="120" r="72" fill="#9f1239" />
          {[
            [94, 98, -20],
            [142, 98, 22],
            [118, 118, 8],
            [96, 140, 28],
            [142, 138, -26],
          ].map(([x, y, rot], i) => (
            <g key={i} transform={`translate(${x},${y}) rotate(${rot})`}>
              <path d="M-12 4C-12 -8 12 -8 12 4C8 10 -8 10 -12 4Z" fill="#fef3c7" stroke="#d97706" strokeWidth="1.2" />
            </g>
          ))}
          <Leaf x={116} y={96} rot={-12} s={0.85} fill="#22c55e" />
          <Leaf x={122} y={146} rot={40} s={0.85} fill="#16a34a" />
        </>
      );

    case "japan-okonomiyaki":
      return (
        <>
          <PlateShell uid={uid} kind="skillet" well="#3f3f46" />
          <circle cx="120" cy="120" r="70" fill="#d97706" stroke="#92400e" strokeWidth="2.5" />
          <circle cx="120" cy="120" r="60" fill="#78350f" opacity="0.82" />
          {/* Kewpie mayo lattice */}
          {[76, 94, 112, 130, 148].map((y, i) => (
            <line key={i} x1="64" y1={y} x2="176" y2={y + 8} stroke="#fef9c3" strokeWidth="2.8" strokeLinecap="round" />
          ))}
          {/* Scallions & nori */}
          {[
            [96, 102],
            [136, 96],
            [114, 126],
            [142, 134],
            [92, 142],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.5" fill="#16a34a" />
          ))}
          <path d="M98 112Q120 96 142 114M92 132Q118 118 144 134" fill="none" stroke="#f5d0fe" strokeWidth="2.2" opacity="0.8" />
        </>
      );

    case "mexico-pozole-rojo":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#f5ebe0" well="#b91c1c" />
          <circle cx="120" cy="120" r="72" fill="#dc2626" />
          {[
            [94, 96],
            [126, 90],
            [148, 114],
            [88, 128],
            [116, 138],
            [142, 142],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
          ))}
          {/* Radish slices */}
          <circle cx="118" cy="108" r="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="2.5" />
          <circle cx="136" cy="124" r="9" fill="#fff1f2" stroke="#e11d48" strokeWidth="2.5" />
          <Leaf x={96} y={114} rot={-22} s={1} fill="#16a34a" />
          <Leaf x={112} y={148} rot={26} s={0.9} fill="#22c55e" />
        </>
      );

    case "france-bouillabaisse":
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#faf5eb" well="#c2410c" />
          <circle cx="120" cy="120" r="72" fill="#ea580c" />
          {/* Saffron broth swirl */}
          <path d="M72 116Q120 82 162 122" fill="none" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
          {/* Mussels */}
          <ellipse cx="90" cy="98" rx="14" ry="8" transform="rotate(-30 90 98)" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
          <ellipse cx="148" cy="104" rx="14" ry="8" transform="rotate(35 148 104)" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
          {/* Shrimp & crouton */}
          <path d="M104 138C104 126 128 124 134 138" fill="none" stroke="#fca5a5" strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="122" cy="112" rx="16" ry="11" transform="rotate(-14 122 112)" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
          <Leaf x={140} y={136} rot={24} s={0.95} fill="#16a34a" />
        </>
      );

    case "thailand-som-tum":
      return (
        <>
          <PlateShell uid={uid} rim="#f5f5f4" well="#fafaf9" />
          <circle cx="120" cy="120" r="64" fill="#ecfccb" opacity="0.9" />
          {[
            [74, 96, 166, 108],
            [78, 114, 160, 128],
            [82, 134, 154, 146],
          ].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#a3e635" strokeWidth="3.5" strokeLinecap="round" />
          ))}
          {[
            [92, 104],
            [144, 114],
            [114, 144],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="7.5" fill="#dc2626" />
          ))}
          <path d="M110 100C114 90 132 90 136 102" fill="none" stroke="#fb923c" strokeWidth="8" strokeLinecap="round" />
          <circle cx="126" cy="126" r="4" fill="#d97706" />
          <circle cx="102" cy="130" r="4" fill="#d97706" />
          <Leaf x={152} y={142} rot={-22} s={0.95} fill="#16a34a" />
        </>
      );

    case "thailand-massaman":
    default:
      return (
        <>
          <PlateShell uid={uid} kind="bowl" rim="#f5f5f4" well="#b45309" />
          {[
            [94, 96],
            [142, 98],
            [116, 140],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="14" fill="#fde047" />
          ))}
          {[
            [118, 96],
            [96, 130],
            [146, 128],
          ].map(([x, y], i) => (
            <rect key={i} x={x - 10} y={y - 8} width="20" height="16" rx="4" fill="#7c2d12" />
          ))}
          <circle cx="120" cy="118" r="3" fill="#fef3c7" />
          <circle cx="132" cy="114" r="3" fill="#fef3c7" />
          <Leaf x={112} y={114} rot={25} s={0.9} fill="#16a34a" />
        </>
      );
  }
}

export function FoodDishSvg({ variant, alt, className }: FoodDishSvgProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");

  return (
    <svg
      viewBox="0 0 240 240"
      className={className}
      role={alt ? "img" : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id={`${uid}-sh`} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#0f172a" floodOpacity="0.16" />
        </filter>
      </defs>
      {renderDishArtwork(variant, uid)}
    </svg>
  );
}

export default FoodDishSvg;
