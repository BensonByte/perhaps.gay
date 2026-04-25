/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C1T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 04:26:14 C5T
 */
/**
 * Theme System
 * Each theme has:
 * - name: Display name
 * - palette: [background, secondary/card, text, accent]
 * - proOnly: boolean (optional, defaults to false)
 * - category: string (for organization)
 */

export const customExports = [
  {
    name: 'Image',
    icon: '/themes/11.png',
    comingSoon: true,
  },
  {
    name: 'Video',
    icon: '/themes/11.png',
    comingSoon: true,
  },
];

// Theme categories for organization
export const themeCategories = [
  { id: 'basics', name: 'Basics', icon: '○' },
  { id: 'nature', name: 'Nature', icon: '🌿' },
  { id: 'warm', name: 'Warm & Cozy', icon: '☕' },
  { id: 'cool', name: 'Cool & Fresh', icon: '❄️' },
  { id: 'vibrant', name: 'Vibrant', icon: '✨' },
  { id: 'pastel', name: 'Pastel', icon: '🌸' },
  { id: 'dark', name: 'Dark Mode', icon: '🌙' },
  { id: 'gradient', name: 'Gradients', icon: '🎨' },
];

export const themes = [
  // === BASICS (Free) ===
  {
    name: 'Light',
    palette: ['#FFFFFF', '#F2F2F2', '#1F2937', '#6170F8'],
    category: 'basics',
  },
  {
    name: 'Dark',
    palette: ['#2A303C', '#242933', '#A6ADBB', '#6D68E6'],
    category: 'basics',
  },
  {
    name: 'Black',
    palette: ['#000000', '#0D0D0D', '#CCCCCC', '#343232'],
    category: 'basics',
  },

  // === NATURE (Pro) ===
  {
    name: 'Forest',
    palette: ['#171212', '#151010', '#D6CBCB', '#4AB855'],
    proOnly: true,
    category: 'nature',
  },
  {
    name: 'Ocean',
    palette: ['#023E8A', '#0077B6', '#90E0EF', '#CAF0F8'],
    proOnly: true,
    category: 'nature',
  },
  {
    name: 'Lagoon',
    palette: ['#D8F3DC', '#95D5B2', '#52B788', '#2D6A4F'],
    proOnly: true,
    category: 'nature',
  },
  {
    name: 'Moss',
    palette: ['#F4F1EE', '#C3C8BD', '#909E88', '#5F6F52'],
    proOnly: true,
    category: 'nature',
  },
  {
    name: 'Rainforest',
    palette: ['#0B3D2E', '#145A42', '#A3D9A5', '#7CFC00'],
    proOnly: true,
    category: 'nature',
  },
  {
    name: 'Desert',
    palette: ['#EDC9AF', '#D4A574', '#8B4513', '#F4A460'],
    proOnly: true,
    category: 'nature',
  },
  {
    name: 'Aurora',
    palette: ['#0D1B2A', '#1B263B', '#778DA9', '#00D9FF'],
    proOnly: true,
    category: 'nature',
  },
  {
    name: 'Cherry Blossom',
    palette: ['#FFB7C5', '#FF69B4', '#FFFFFF', '#FF1493'],
    proOnly: true,
    category: 'nature',
  },
  {
    name: 'Autumn',
    palette: ['#FFF3E0', '#FFE0B2', '#795548', '#FF5722'],
    proOnly: true,
    category: 'nature',
  },
  {
    name: 'Spring',
    palette: ['#E8F5E9', '#C8E6C9', '#388E3C', '#8BC34A'],
    proOnly: true,
    category: 'nature',
  },

  // === WARM & COZY (Pro) ===
  {
    name: 'Coffee',
    palette: ['#20161F', '#1D141C', '#756E63', '#DB924B'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Mocha',
    palette: ['#3E2C27', '#5C4033', '#A9746E', '#D7CCC8'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Chai',
    palette: ['#F2E4D5', '#D6BAA4', '#A98467', '#5C4B3B'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Latte',
    palette: ['#F6E7D7', '#E8C9A3', '#C8A888', '#A47551'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Cinnamon',
    palette: ['#3B1F0D', '#5B3A29', '#A9714B', '#D6AD8E'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Espresso',
    palette: ['#24160D', '#3E1F0D', '#5D2E1A', '#A47149'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Toffee',
    palette: ['#F5EBDD', '#E3C7A5', '#D2A679', '#A67852'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Oat Milk',
    palette: ['#FAF4E1', '#EFE7D2', '#D6C8B2', '#B6A58A'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Vanilla Bean',
    palette: ['#FDF6EC', '#F1E1C9', '#E6CCB2', '#A47551'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Caramel',
    palette: ['#FFD59A', '#FFB347', '#C68B3E', '#8B5A2B'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Honey',
    palette: ['#FFF8DC', '#FFE4B5', '#DAA520', '#B8860B'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Cocoa',
    palette: ['#D7CCC8', '#BCAAA4', '#8D6E63', '#5D4037'],
    proOnly: true,
    category: 'warm',
  },

  // === COOL & FRESH (Pro) ===
  {
    name: 'Mint',
    palette: ['#DFFFE0', '#A7F6B8', '#7ED6A5', '#3FA67E'],
    proOnly: true,
    category: 'cool',
  },
  {
    name: 'Arctic',
    palette: ['#E3F2FD', '#BBDEFB', '#64B5F6', '#1976D2'],
    proOnly: true,
    category: 'cool',
  },
  {
    name: 'Ice',
    palette: ['#F0F8FF', '#E6F3FF', '#A5D8FF', '#339AF0'],
    proOnly: true,
    category: 'cool',
  },
  {
    name: 'Glacier',
    palette: ['#E0F7FA', '#B2EBF2', '#4DD0E1', '#00ACC1'],
    proOnly: true,
    category: 'cool',
  },
  {
    name: 'Steel',
    palette: ['#ECEFF1', '#CFD8DC', '#607D8B', '#455A64'],
    proOnly: true,
    category: 'cool',
  },
  {
    name: 'Silver',
    palette: ['#F5F5F5', '#E0E0E0', '#757575', '#424242'],
    proOnly: true,
    category: 'cool',
  },
  {
    name: 'Iron',
    palette: ['#ECEFF1', '#B0BEC5', '#78909C', '#455A64'],
    proOnly: true,
    category: 'cool',
  },
  {
    name: 'Foggy Morning',
    palette: ['#E0E4E3', '#C2CCCF', '#99AABB', '#667788'],
    proOnly: true,
    category: 'cool',
  },

  // === VIBRANT (Pro) ===
  {
    name: 'Sunset',
    palette: ['#FF7B00', '#FF8800', '#FFF1E6', '#FFB700'],
    proOnly: true,
    category: 'vibrant',
  },
  {
    name: 'Neon',
    palette: ['#0D0D0D', '#1A1A2E', '#EAEAEA', '#00FF88'],
    proOnly: true,
    category: 'vibrant',
  },
  {
    name: 'Electric',
    palette: ['#1A1A2E', '#16213E', '#E94560', '#0F3460'],
    proOnly: true,
    category: 'vibrant',
  },
  {
    name: 'Synthwave',
    palette: ['#2B1055', '#7597DE', '#FF10F0', '#00FFF7'],
    proOnly: true,
    category: 'vibrant',
  },
  {
    name: 'Cyberpunk',
    palette: ['#0D0221', '#0D0221', '#FF00FF', '#00FFFF'],
    proOnly: true,
    category: 'vibrant',
  },
  {
    name: 'Beach Ball',
    palette: ['#FFD23F', '#EE4266', '#3BCEAC', '#0EAD69'],
    proOnly: true,
    category: 'vibrant',
  },
  {
    name: 'Pineapple Pop',
    palette: ['#FFFEB7', '#FFE869', '#FFC53A', '#FFAB00'],
    proOnly: true,
    category: 'vibrant',
  },
  {
    name: 'Tropical',
    palette: ['#00CED1', '#FF6B6B', '#FFFFFF', '#FFE66D'],
    proOnly: true,
    category: 'vibrant',
  },
  {
    name: 'Candy',
    palette: ['#FF6B6B', '#FFE66D', '#4ECDC4', '#45B7D1'],
    proOnly: true,
    category: 'vibrant',
  },
  {
    name: 'Rainbow',
    palette: ['#FF0000', '#FF7F00', '#FFFFFF', '#00FF00'],
    proOnly: true,
    category: 'vibrant',
  },

  // === PASTEL (Pro) ===
  {
    name: 'Rose',
    palette: ['#FFE4E6', '#FDA4AF', '#FB7185', '#E11D48'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Coral Reef',
    palette: ['#FFDDD2', '#FFB4A2', '#E5989B', '#B5838D'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Peachy',
    palette: ['#FFF1E6', '#FFE5B4', '#FFB347', '#FF7F50'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Lavender',
    palette: ['#F4F1FB', '#D6C6F2', '#B497E7', '#8D6EB7'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Creamsicle',
    palette: ['#FFF0D7', '#FFD8A8', '#FFB5A7', '#FF9AA2'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Bubblegum',
    palette: ['#FEE2F8', '#FBCFE8', '#F472B6', '#DB2777'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Dusty Rose',
    palette: ['#F2D5D0', '#E3BDB8', '#C19990', '#8C6A5D'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Cotton Candy',
    palette: ['#FFB6C1', '#87CEEB', '#FFFFFF', '#DDA0DD'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Baby Blue',
    palette: ['#E3F2FD', '#BBDEFB', '#90CAF9', '#42A5F5'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Seafoam',
    palette: ['#E0F2F1', '#B2DFDB', '#80CBC4', '#26A69A'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Lilac',
    palette: ['#F3E5F5', '#E1BEE7', '#BA68C8', '#8E24AA'],
    proOnly: true,
    category: 'pastel',
  },
  {
    name: 'Peach',
    palette: ['#FFF5EE', '#FFDAB9', '#FFCBA4', '#E9967A'],
    proOnly: true,
    category: 'pastel',
  },

  // === DARK MODE (Pro) ===
  {
    name: 'Noir',
    palette: ['#121212', '#1E1E1E', '#444444', '#888888'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Midnight',
    palette: ['#0F0F23', '#1A1A3E', '#E0E0FF', '#6366F1'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Charcoal',
    palette: ['#1C1C1C', '#2D2D2D', '#B0B0B0', '#FF6B35'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Deep Space',
    palette: ['#0B0B1A', '#161629', '#A0A0C0', '#8B5CF6'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Obsidian',
    palette: ['#0D0D0D', '#171717', '#A0A0A0', '#4ADE80'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Dark Ocean',
    palette: ['#0A1628', '#132743', '#64B5F6', '#00BCD4'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Dark Forest',
    palette: ['#0A1F0A', '#143214', '#90EE90', '#32CD32'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Dark Rose',
    palette: ['#1A0A14', '#2D1423', '#FFB6C1', '#FF69B4'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Dracula',
    palette: ['#282A36', '#44475A', '#F8F8F2', '#FF79C6'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Nord',
    palette: ['#2E3440', '#3B4252', '#ECEFF4', '#88C0D0'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Gruvbox',
    palette: ['#282828', '#3C3836', '#EBDBB2', '#FE8019'],
    proOnly: true,
    category: 'dark',
  },
  {
    name: 'Tokyo Night',
    palette: ['#1A1B26', '#24283B', '#A9B1D6', '#7AA2F7'],
    proOnly: true,
    category: 'dark',
  },

  // === EARTH TONES (Pro) ===
  {
    name: 'Coconut Grove',
    palette: ['#FFF1E0', '#E1C699', '#A47E3B', '#5A3E1B'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Driftwood',
    palette: ['#EAE3DC', '#C7BFB2', '#9E9481', '#5C5346'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Frosted Almond',
    palette: ['#ECE2D0', '#D5C4A1', '#A68A64', '#665C49'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Birchwood',
    palette: ['#EAE0D5', '#DCC6B0', '#B89E8D', '#5C4438'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Clay',
    palette: ['#F1E4D4', '#DDB892', '#A68A64', '#6C584C'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Ashwood',
    palette: ['#D9D6CF', '#A6A2A1', '#726E6D', '#494544'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Cedar',
    palette: ['#ECD9C6', '#C1A78F', '#946F5A', '#5C3B29'],
    proOnly: true,
    category: 'warm',
  },
  {
    name: 'Herbal Tea',
    palette: ['#F5F5DC', '#E1E0C0', '#BFD8B8', '#8BAA91'],
    proOnly: true,
    category: 'nature',
  },

  // === GRADIENT-INSPIRED (Pro) ===
  {
    name: 'Sunrise',
    palette: ['#FF9A8B', '#FF6A88', '#FFFFFF', '#FF99AC'],
    proOnly: true,
    category: 'gradient',
  },
  {
    name: 'Purple Rain',
    palette: ['#667EEA', '#764BA2', '#FFFFFF', '#F093FB'],
    proOnly: true,
    category: 'gradient',
  },
  {
    name: 'Emerald Dream',
    palette: ['#11998E', '#38EF7D', '#FFFFFF', '#56CCF2'],
    proOnly: true,
    category: 'gradient',
  },
  {
    name: 'Velvet',
    palette: ['#834D9B', '#D04ED6', '#FFFFFF', '#F5576C'],
    proOnly: true,
    category: 'gradient',
  },
  {
    name: 'Mango',
    palette: ['#FFE259', '#FFA751', '#1A1A1A', '#FF6B6B'],
    proOnly: true,
    category: 'gradient',
  },
  {
    name: 'Berry',
    palette: ['#8E2DE2', '#4A00E0', '#FFFFFF', '#FF416C'],
    proOnly: true,
    category: 'gradient',
  },
  {
    name: 'Oceanic',
    palette: ['#0052D4', '#4364F7', '#FFFFFF', '#6FB1FC'],
    proOnly: true,
    category: 'gradient',
  },
  {
    name: 'Peacock',
    palette: ['#005C97', '#363795', '#FFFFFF', '#00D9FF'],
    proOnly: true,
    category: 'gradient',
  },
];

// Helper function to get themes by category
export const getThemesByCategory = (categoryId) => {
  return themes.filter((theme) => theme.category === categoryId);
};

// Helper function to get all free themes
export const getFreeThemes = () => {
  return themes.filter((theme) => !theme.proOnly);
};

// Helper function to get all pro themes
export const getProThemes = () => {
  return themes.filter((theme) => theme.proOnly);
};
