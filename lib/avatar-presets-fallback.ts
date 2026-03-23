import type { AvatarPreset } from "@/lib/redux/features/users/usersApiSlice";

/** Mirrors backend `platform-avatar-presets` so the picker works if the API fails or route conflicts. */
const DEFS: readonly Omit<AvatarPreset, "url">[] = [
    { id: "retro-controller", label: "Retro Controller", category: "Retro Gaming" },
    { id: "arcade-invader", label: "Arcade Invader", category: "Retro Gaming" },
    { id: "game-boy", label: "Classic Handheld", category: "Retro Gaming" },
    { id: "space-fighter", label: "Space Fighter", category: "Retro Gaming" },
    { id: "d20-dice", label: "D20 Dice", category: "RPG & Fantasy" },
    { id: "pixel-sword", label: "Pixel Sword", category: "RPG & Fantasy" },
    { id: "mana-potion", label: "Mana Potion", category: "RPG & Fantasy" },
    { id: "wizard-hat", label: "Wizard Hat", category: "RPG & Fantasy" },
    { id: "dragon-egg", label: "Dragon Egg", category: "RPG & Fantasy" },
    { id: "vr-headset", label: "VR Headset", category: "Cyberpunk & Sci-Fi" },
    { id: "cpu-chip", label: "Neural Chip", category: "Cyberpunk & Sci-Fi" },
    { id: "mech-eye", label: "Mech Eye", category: "Cyberpunk & Sci-Fi" },
    { id: "cyber-skull", label: "Neon Skull", category: "Cyberpunk & Sci-Fi" },
    { id: "hacker-terminal", label: "Hacker Terminal", category: "Cyberpunk & Sci-Fi" },
    { id: "laser-blaster", label: "Laser Blaster", category: "Cyberpunk & Sci-Fi" },
    { id: "shuriken", label: "Ninja Star", category: "Esports & Action" },
    { id: "glitch-ghost", label: "Glitch Ghost", category: "Esports & Action" },
    { id: "power-crystal", label: "Power Crystal", category: "Esports & Action" },
    { id: "esports-trophy", label: "Champions Cup", category: "Esports & Action" },
    { id: "steampunk-gear", label: "Brass Gear", category: "Esports & Action" },
];

/** Relative URLs work for `<img src>` on both server and client (resolve to the current origin). */
export function getLocalAvatarPresets(): AvatarPreset[] {
    return DEFS.map((p) => ({
        ...p,
        url: `/avatars/presets/${p.id}.svg`,
    }));
}
