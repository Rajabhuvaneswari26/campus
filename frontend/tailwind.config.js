/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cegLeft: '#36B3A1',
        cegRight: '#6B5A5A',
        cegPrimary: '#36B3A1',
        cegSecondary: '#6B5A5A',
        cegBg: '#F7F9FC',
        background: '#F7F9FC',
        surface: '#FFFFFF',
        textPrimary: '#1E1E1E',
        textSecondary: '#4A4A4A'
      },
      backgroundImage: {
        'ceg-gradient': 'linear-gradient(135deg, #36B3A1, #6B5A5A)',
      },
      fontFamily: {
        poppins: ['Poppins', 'Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        card: '0 8px 24px rgba(0,0,0,0.08)',
        'ceg-card': '0 4px 20px rgba(54, 179, 161, 0.15)'
      },
      borderRadius: {
        card: '12px',
        'ceg-button': '8px'
      }
    }
  },
  plugins: []
}


