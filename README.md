# Beurtje

Houd het onderhoud van je voertuigen bij: log beurten en reparaties met datum,
kilometerstand en kosten, en krijg een e-mail als de volgende beurt eraan komt.

- `backend/`: API in Laravel, met SQLite
- `frontend/`: Angular-app die alleen via de API praat, zodat die later ook als mobiele app verpakt kan worden

## Hosten

Alles draait in één container. De database staat in het volume `/data`.

```sh
APP_URL=https://jouwdomein.nl docker compose up -d --build
```

De app luistert op poort 8080, of op `$PORT` als je hostingplatform die zet.
Zet er zelf HTTPS voor, bijvoorbeeld met Caddy, of laat je platform dat doen.
Op een platform dat een Dockerfile bouwt, koppel je een permanente schijf aan
`/data`. Zonder die schijf ben je bij elke nieuwe versie je gegevens kwijt.
Draai één exemplaar van de container tegelijk.

| Variabele | Waarvoor |
| --- | --- |
| `APP_URL` | Het adres van de site, voor links in e-mails |
| `MAIL_MAILER` | `smtp` om echt te mailen. Standaard `log`: e-mails komen dan alleen in het containerlog |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS` | Gegevens van je mailserver |
| `APP_KEY` | Optioneel. Wordt anders eenmalig aangemaakt in `/data/app.key` |

Zonder mailserver werken herinneringen per e-mail en "wachtwoord vergeten" niet.

Reservekopie van de database:

```sh
docker compose exec beurtje php -r '(new SQLite3("/data/database.sqlite"))->exec("VACUUM INTO \"/data/backup.sqlite\"");'
docker compose cp beurtje:/data/backup.sqlite .
docker compose exec beurtje rm /data/backup.sqlite
```

## Lokaal ontwikkelen

Nodig: PHP 8.3+, Composer en Node 22.22.3+.

```sh
cd backend
composer setup
php artisan db:seed      # demo@example.com / password
php artisan serve

cd frontend              # in een tweede terminal
npm install
npm start                # http://localhost:4200
```

Tests: `php artisan test` in `backend`, `npm test` in `frontend`.
Herinneringen direct versturen: `php artisan reminders:send`.

## Als mobiele app uitbrengen

De frontend is er klaar voor om met [Capacitor](https://capacitorjs.com) verpakt te worden:

1. Zet in `frontend/src/environments/environment.ts` het volledige adres van de API.
2. Voeg Capacitor toe, met `dist/frontend/browser` als `webDir`.

Inloggen gaat met een token in plaats van cookies, dus dat werkt ook vanuit een app.
