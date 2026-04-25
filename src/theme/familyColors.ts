const palettes = [
  {
    accent: "#1E78FF",
    tint: "#EEF6FF",
    soft: "#F7FBFF",
    gradient: "linear-gradient(135deg, #F7FBFF 0%, #FFFFFF 48%, #EAF3FF 100%)"
  },
  {
    accent: "#14B37D",
    tint: "#ECFAF4",
    soft: "#F7FDFA",
    gradient: "linear-gradient(135deg, #F7FDFA 0%, #FFFFFF 50%, #E8F8F1 100%)"
  },
  {
    accent: "#F46F52",
    tint: "#FFF1ED",
    soft: "#FFFAF8",
    gradient: "linear-gradient(135deg, #FFFAF8 0%, #FFFFFF 50%, #FFEDE7 100%)"
  },
  {
    accent: "#D5A63D",
    tint: "#FFF8E7",
    soft: "#FFFCF5",
    gradient: "linear-gradient(135deg, #FFFCF5 0%, #FFFFFF 52%, #FFF5D8 100%)"
  }
];

const hashId = (id: string) =>
  id.split("").reduce((hash, character) => hash + character.charCodeAt(0), 0);

export const getFamilyPalette = (id: string, index?: number) =>
  palettes[(index ?? hashId(id)) % palettes.length];
