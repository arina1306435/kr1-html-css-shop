const { useState, useEffect } = React;

function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    if (isDark) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return (
    <button 
      onClick={() => setIsDark(!isDark)} 
      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', marginRight: '10px' }}
      aria-label="Переключить тему"
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  );
}

const themeRoot = document.getElementById('react-theme-root');
if (themeRoot) {
  const root = ReactDOM.createRoot(themeRoot);
  root.render(<ThemeToggle />);
}