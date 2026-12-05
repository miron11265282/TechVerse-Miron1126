/* miron1126 TechVerse — настройки облака (аккаунты и сохранения).
 * Заполни после создания бесплатного проекта Firebase — пошагово в docs/CLOUD.md.
 * Пока поля пустые, игра работает как раньше, а в разделе «Аккаунт» показывает инструкцию. */
window.SG = window.SG || {};
SG.CLOUD_CONFIG = {
  // ВАРИАНТ 1 (рекомендуется) — Supabase, инструкция в docs/SUPABASE.md. Если заполнено, Firebase не используется.
  supabaseUrl: 'https://zzpppkjjajuexqupcvbw.supabase.co',     // Supabase → Project Settings → API → Project URL, например https://abcd1234.supabase.co
  supabaseKey: 'sb_publishable_tH5659YT99mhzk0edJhu5w_YUxSiD9r',     // там же: публичный ключ anon / publishable (НЕ service_role!)
  // ВАРИАНТ 2 — Firebase, инструкция в docs/CLOUD.md
  apiKey: '',          // Firebase → Настройки проекта → Общие → «Ключ веб-API»
  databaseURL: '',     // Realtime Database, например https://my-sysgen-default-rtdb.europe-west1.firebasedatabase.app
  googleClientId: '',  // Google Cloud → Учётные данные → «Идентификатор клиента OAuth» (тип «Веб-приложение»)
  loginPage: ''        // адрес страницы входа, например https://miron1126.github.io/system-generator/login.html
};
