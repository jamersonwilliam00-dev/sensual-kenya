// Applies the saved light/dark theme before the page paints (kept out of index.html for the security policy).
(function () {
        try {
          var dark = localStorage.getItem('sensual-kenya-theme-choice') === 'dark';
          document.documentElement.classList.toggle('dark', dark);
          document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
        } catch (e) {}
      })();
