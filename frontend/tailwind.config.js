export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // 🌹 Luxury Burgundy Theme
        primary: '#B91C1C',
        primaryDark: '#991B1B',
        accent: '#E11D48',

        // 🌸 Light Theme
        surface: '#FDF4F5',
        surface2: '#F8EDEE',
        card: '#FFFFFF',

        // 📝 Text
        text: '#1F2937',
        muted: '#6B7280',

        // 🍷 Sidebar
        sidebar: '#2B0F14',
        sidebarHover: '#44161D',

        // Status
        success: '#16A34A',
        warning: '#F59E0B',
        danger: '#DC2626',

        // Borders
        border: '#F3D5D8',

        // 🌙 Dark Theme
        darkbg: '#14090A',
        darkcard: '#201214',
        darkborder: '#47252B',
      },

      boxShadow: {
        soft: '0 20px 45px rgba(127,29,29,.10)',

        glow: '0 0 30px rgba(185,28,28,.30)',

        card: '0 18px 40px rgba(0,0,0,.08)',
      },

      borderRadius: {
        xl3: '24px',
      },

      transitionDuration: {
        400: '400ms',
      },
    },
  },
  plugins: [],
};