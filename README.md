# Abdulla S — Document Controller

PHP portfolio with a scroll-driven portrait, interactive Three.js scenes, a downloadable résumé, Google Gemini chat and a consultation form.

## Run locally

Use PHP 8.1 or newer with mbstring, PDO SQLite and cURL enabled. From the project folder, run the following commands in PowerShell.

```powershell
$env:PORTFOLIO_DATA_DIR = Join-Path $HOME 'abdulla-private'
php -S 127.0.0.1:8080
```

Open [the local portfolio](http://127.0.0.1:8080/). XAMPP Apache can also serve the project. Use a PHP host for production. GitHub Pages cannot execute PHP.

## Configuration

- Edit the public contact details in `config.php`. Empty links stay hidden.
- Set `PORTFOLIO_DATA_DIR` to a writable folder outside the web root. Form submissions are stored in `consultations.sqlite` there. Run `php consultation.php` locally to review them.
- Set `GEMINI_API_KEY` on the server or place `gemini.key` in the private data folder. The optional `PORTFOLIO_AI_MODEL` setting defaults to `gemini-3.1-flash-lite`. Free-text questions and recent context go to Gemini. Portfolio shortcuts work locally.
- WhatsApp forwarding requires a separate Meta business sender, an opted-in recipient and an approved six-field template. Configure `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_TEMPLATE_NAME` and `WHATSAPP_TEMPLATE_LANGUAGE` on the server. The form saves requests independently of forwarding.
- Keep credentials and submitted data out of the repository. Configure usage quotas before public deployment.

## Assets

The 240-frame hero ships in desktop and mobile sizes. To rebuild it from the original numbered JPEGs, run `php -d extension=gd build-walk.php "path/to/frames"`. The older sequence in `assets/walk` provides a fallback. The local Three.js distribution includes its [license](assets/three-LICENSE.txt).
