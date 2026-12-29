(function() {
  try {
    localStorage.removeItem('formkalp-theme');
    document.documentElement.classList.remove('theme-dark');
    document.documentElement.classList.add('theme-light');
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.style.colorScheme = 'light';
  } catch(e) {}
})();
