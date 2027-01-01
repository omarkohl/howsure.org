# Running your own server

The version of HowSure with accounts runs as one Docker container with one database file. This guide is
for somebody who knows Docker and has a machine that is always on. You also need:

- a domain or subdomain that leads to the machine
- a reverse proxy with HTTPS
- a mail account that can send mails with SMTP, or a mail relay of your own: people log in with a code from a mail

You can read everything that people save here. The page "Accounts and privacy" of the site tells them so, and what
is stored. It does not know what your proxy logs about visits, or how long you keep backups.

## Start

Make a folder for the server, and in it one for the data that nobody else can read:

```bash
mkdir howsure && cd howsure
mkdir -m 700 data
```

Save this as `compose.yaml`. The newest version is on the
[releases page](https://github.com/omarkohl/howsure.org/releases); `1.3` gets the fixes of `1.3`, but no
new features.

```yaml
services:
  howsure:
    image: ghcr.io/omarkohl/howsure.org:1.3
    restart: unless-stopped
    # Whoever owns the folder data: the output of `id -u` and `id -g`
    user: '1000:1000'
    # Only the proxy on this machine can reach it
    ports: ['127.0.0.1:8080:8080']
    env_file: howsure.env
    volumes: ['./data:/data']
    read_only: true
    cap_drop: [ALL]
    security_opt: ['no-new-privileges:true']
```

Save this as `howsure.env`, with your own values:

```ini
HOWSURE_BASE_URL=https://howsure.example
HOWSURE_MAIL_FROM=HowSure <hello@howsure.example>
HOWSURE_SMTP_HOST=mail.example
HOWSURE_SMTP_USER=user
HOWSURE_SMTP_PASSWORD='password'
HOWSURE_CONTACT=Ada Lovelace <ada@howsure.example>
```

It holds a password. Then send yourself a mail, and start the server if it has arrived:

```bash
chmod 600 howsure.env
docker compose run --rm howsure test-mail you@example.org
docker compose up --detach --wait
curl http://127.0.0.1:8080/api/health
```

The answer is `{"status":"ok"}`. If not, `docker compose logs` says why; `unable to open database file` means
that `user` is not the owner of the folder `data`. Now set up the
[reverse proxy](#reverse-proxy), open the site and log in: the first login with an address creates its
account.

Run only one container with the same data, and keep the data on a local disk, not on a network drive.

## Configuration

| Variable                   | Meaning                                                                                                         |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `HOWSURE_BASE_URL`         | Required. The address that people open, with `https://` and without a path                                      |
| `HOWSURE_MAIL_FROM`        | Required. The sender of the mails, with or without a name                                                       |
| `HOWSURE_SMTP_HOST`        | Required. The mail server, only its name or IP address, see [Mail](#mail)                                       |
| `HOWSURE_SMTP_PORT`        | Its port. Default 587, 465 or 25, for `starttls`, `tls` or `none`                                               |
| `HOWSURE_SMTP_SECURITY`    | The encryption: `starttls` (default), `tls` or `none`                                                           |
| `HOWSURE_SMTP_USER`        | The login name, if the mail server wants one. Not possible with `none`                                          |
| `HOWSURE_SMTP_PASSWORD`    | Required if there is a user                                                                                     |
| `HOWSURE_CONTACT`          | Your name and email address, for the page "Contact". Everybody can read them                                    |
| `HOWSURE_ADMINS`           | The email addresses of the [site admins](#site-admins), with commas between them                                |
| `HOWSURE_PROXY_HEADER`     | The header with the address of the visitor, see [below](#limit-for-each-visitor)                                |
| `HOWSURE_GOATCOUNTER_SITE` | Count visits with [GoatCounter](https://www.goatcounter.com/), see [below](#count-visits)                       |
| `HOWSURE_ADDR`             | Where the server listens in the container. Default `:8080`                                                      |
| `HOWSURE_DB`               | The database file in the container. Default `/data/db`                                                          |
| `HOWSURE_APP_DIR`          | The folder of the app in the container. Default `/app`                                                          |
| `HOWSURE_MAIL_DIR`         | Writes mails into this folder instead of sending them, to try things out. Not together with `HOWSURE_SMTP_HOST` |

After a change, run `docker compose up --detach --wait` again.

## Reverse proxy

Any proxy will do if it does this:

- It offers **HTTPS** at the address in `HOWSURE_BASE_URL`. Without it nobody can log in, as browsers refuse
  the cookie. The site needs a domain or subdomain of its own, not a path such as `example.org/howsure`.
- It passes on **all paths** without changing or caching the answers. It waits at least 30 seconds for one,
  as mail servers can be slow.
- It tells the server the **address of the visitor** in a header, and lets no visitor write this header:
  see [below](#limit-for-each-visitor).
- It **does not log** the bodies of requests, nor the headers `Cookie` and `Set-Cookie`. They hold codes
  and sessions, with which others can log in.
- It should compress the answers, which makes the first visit much faster, and send
  `Strict-Transport-Security`, so that browsers never try it without HTTPS.

For [Caddy](https://caddyserver.com/), which also gets the certificate, this is all:

```caddyfile
howsure.example {
	encode
	header Strict-Transport-Security max-age=31536000
	reverse_proxy 127.0.0.1:8080
}
```

For nginx, this is the part that matters:

```nginx
location / {
	proxy_pass http://127.0.0.1:8080;
	proxy_set_header X-Forwarded-For $remote_addr;
	add_header Strict-Transport-Security max-age=31536000 always;
}
```

If the proxy runs in a container too, it cannot reach `127.0.0.1` of the machine. Put it into the same
`compose.yaml`, or into a network of its own with this service, let it use `howsure:8080`, and remove `ports`.
Never open port 8080 to other machines.

### Count visits

The server counts no visits. To count them with [GoatCounter](https://www.goatcounter.com/), set
`HOWSURE_GOATCOUNTER_SITE` to the part of your address there before `.goatcounter.com`. It learns which kind of page is
opened, never which prediction. The page "Accounts and privacy" then names it. An installed app keeps its copy of the
page, so it follows a change of this setting only with the next version.

### Limit for each visitor

The server sends 20 login mails an hour, and 50 a day, to one visitor. Without the address of the visitor, it
takes all of them for one, and nobody can log in after 50 logins on a day. With a proxy as above, add this line
to `howsure.env`, and run `docker compose up --detach --wait` again:

```ini
HOWSURE_PROXY_HEADER=X-Forwarded-For
```

The last address in the header counts. So the proxy has to add the address at the end, or to replace the header.
A proxy that passes on what the visitor sends, as nginx does without the line above, lets anybody use up the 500
mails that the server sends on a day.

If there is another proxy or a CDN in front of this one, the last address is not that of the visitor. Use the
header in which the first one puts it, and let nobody reach the second one directly.

## Mail

- `HOWSURE_SMTP_SECURITY` is `starttls` for mail servers that switch to encryption after the start, mostly on port
  587, and `tls` for those that encrypt from the start, mostly on port 465. With both, the server sends nothing
  without encryption or with a wrong certificate. For `none`, see [below](#a-mail-relay-of-your-own).
- Write the password between single quotes in `howsure.env`, so that Docker does not change characters such as `$`
  and `#`. In the password itself, `'` becomes `\'`.
- Use a sender that the mail account may use. See also [below](#so-that-mails-are-not-taken-for-spam).
- Whoever answers a mail reaches `HOWSURE_CONTACT`, or the sender if that is not set.
- The server sends at most 500 mails a day: codes, reminders, and mails about invitations and proposed results.

This sends a test mail, also while the server is running. If the mail server refuses it, you see its answer:

```bash
docker compose run --rm howsure test-mail you@example.org
```

### So that mails are not taken for spam

If mails end up as spam, people cannot log in. Nothing guarantees that they do not, but this helps:

- Take a sender in the domain of the site: `hello@howsure.example` for `https://howsure.example`.
- Set up SPF and DKIM for this domain, as your provider describes. DKIM should also sign the headers `List-Unsubscribe`
  and `List-Unsubscribe-Post`: only then do some mail programs show a button to unsubscribe. Most providers do so.
- Add a DMARC record. Start with `v=DMARC1; p=none; rua=mailto:you@howsure.example`, which only sends you reports. When
  these show that your own mails pass, change to `p=quarantine`, and later to `p=reject`.
- Use a provider for transactional mails, and not one for newsletters or your private mailbox. Look now and then
  which mails came back (bounces): many of them harm the domain.
- Send a mail to the address that [mail-tester.com](https://www.mail-tester.com) shows, with `test-mail` as above, and read what
  it finds. [Google Postmaster Tools](https://postmaster.google.com) shows what Gmail thinks of your domain.

The button to unsubscribe calls an address under `/api/unsubscribe/`, with a secret in it that only turns mails off.
The server does not write it into its log. If your reverse proxy logs the addresses of requests, leave out this path or
delete the log soon. The same goes for `/public/`: with such an address, anybody can read a prediction or wager that somebody shares.

### A mail relay of your own

For a relay on the same machine, such as Postfix, that needs no login and has no certificate, this replaces the
lines with `HOWSURE_SMTP_` in `howsure.env`:

```ini
HOWSURE_SMTP_HOST=host.docker.internal
HOWSURE_SMTP_SECURITY=none
```

In the container, `localhost` is the container itself. For the name of the machine, add this to the service in
`compose.yaml`:

```yaml
extra_hosts: ['host.docker.internal:host-gateway']
```

The relay has to listen on the address of the machine in the network of Docker, mostly `172.17.0.1`, and to accept mails
from the containers. Let it accept none from the internet, or others send spam through it. If the relay runs in a
container too, put both into one network and use the name of its service instead, without `extra_hosts`.

**With `none`, whoever can listen between the two can read the mails, and log in with the codes in them.** So use it only
on one machine or in a network that is yours alone, and let the relay encrypt what it sends on.

## Notifications on devices

Users can turn on notifications of their browser. There is nothing to set up. The server makes its own key and keeps it
in the database, so a backup has it too. It needs outgoing HTTPS to the push services of the browsers (Google, Mozilla,
Apple, Microsoft), and it does not go through a proxy for that. Without it, the list in the app and the mails still work.

## Backup

Stop the server, copy the folder, start it again. That takes a few seconds; pages that are open say that there
is no connection, and nothing typed is lost.

```bash
docker compose stop
cp -a data "backup-$(date +%Y%m%d-%H%M%S)"
docker compose start
```

Do not copy the database while the server is running: the copy could be broken.

- Keep copies on another machine too. They hold mail addresses and private predictions: protect them like
  the original.
- Delete copies after some time, for example 30 days. Who deletes their account expects that the data goes
  away.

## Restore

Put the copy in place of the data. Everything that has happened since is lost, and accounts that were deleted
since are back.

```bash
docker compose down
mv data data-old
cp -a backup-20270115-030000 data
docker compose up --detach --wait
```

`data-old` is the only place that still has what happened since the backup. Delete it only when you do not need
that any more.

**Try it out before you need it**, but not here: copy a backup into a folder of its own.

```bash
mkdir ../howsure-test
cp -a backup-20270115-030000 ../howsure-test/data
cd ../howsure-test
```

There, save this as `compose.yaml`, with the same `image` and `user` as in your own. Do not copy the rest: in the
network of your proxy, the copy would get some of your visitors.

```yaml
services:
  howsure-test:
    image: ghcr.io/omarkohl/howsure.org:1.3
    user: '1000:1000'
    ports: ['127.0.0.1:8090:8080']
    volumes: ['./data:/data']
    environment:
      HOWSURE_BASE_URL: http://localhost:8090
      HOWSURE_MAIL_FROM: test@howsure.example
      # Not your mail server: the copy would send reminders and other mails to people
      HOWSURE_MAIL_DIR: /data/mails
```

Run `docker compose up --detach --wait`, open `http://localhost:8090` (from another machine with
`ssh -L 8090:127.0.0.1:8090 <server>`) and log in with your address. The mail with the code is a file in
`data/mails`. If your predictions are there, the backup is good. Then remove the copy:

```bash
docker compose down
cd ../howsure
rm -r ../howsure-test
```

## Update

1. Note the number of the present version, such as `1.0.3`. It is also in the line with `ready` of
   `docker compose logs`.

   ```bash
   docker compose exec howsure /howsure version
   ```

2. Make a [backup](#backup).
3. Read the notes of the new version on the
   [releases page](https://github.com/omarkohl/howsure.org/releases) and change the number in
   `compose.yaml`. For fixes of the same version, it stays.
4. Get it and start it. The server brings its database up to date by itself.

   ```bash
   docker compose pull
   docker compose up --detach --wait
   ```

Open pages that are too old for the new version say so, and load it with a click.

**To go back**, put the number that you noted into `compose.yaml`, all three parts of it, and
[restore](#restore) the backup from before the update: a version does not start with a database that a newer one
has changed.

## Site admins

Whoever logs in with an address in `HOWSURE_ADMINS` has the page "Site admin" in the menu. It shows how many accounts,
wagers and predictions there are, how many invitations were accepted and how many accounts are in two or more wagers
(only totals), and helps users who cannot help themselves, as below.

**Trust an admin as much as yourself.** They can give any account another address, and so log in to it and read all of
it. The old address gets a notice, but it can be lost, or nobody reads that mailbox any more. For each change, the admin
needs a code from their own mailbox, so an unlocked device alone is not enough. Admins are set only here, not in the app:
if an admin loses their mailbox or leaves, change `HOWSURE_ADMINS` and start the container again.

## Somebody who has lost their mailbox

Nobody can log in, or change the address of an account, without a code from its mailbox. An admin can give the account
another address. **Whoever has the new address gets the whole account**, with all private predictions, so first make sure:

- who is asking: call them, or ask a friend of theirs. A mail from a new address proves nothing.
- that the new address is right and works: let them write to you from it. It gets no mail before the first login.

Then, on the page "Site admin", enter their username and the new address, and the code that you get. The user is logged
out on all devices, and the old address gets a notice.

Has the only admin lost their mailbox, or is there none? This does the same without a code, and the server can go on
running:

```bash
docker compose exec howsure /howsure change-address baani new@example.org
```

For an admin, put the new address into `HOWSURE_ADMINS` too. Without this command, logging in with it would make a new
account.

## A group without an active admin

Only the admins of a group can invite and remove people. When the last one leaves, somebody else becomes admin. But if
they only do not answer any more, a site admin can make another member an admin: ask for the address of the page of the
group, such as `https://howsure.example/groups/KZ3X…`, and enter it on the page "Site admin" with the username of that
member. The site admin does not see the group.

## Moving from the static site

The site without accounts, such as the one on GitHub Pages, can be replaced by the server **at the same
address**. Then installed apps, settings and all shared links go on working, as browsers keep them for
each address.

1. A day before, set the lifetime (TTL) of the DNS record of the domain to a few minutes.
2. Set up the server as above, with the domain in `HOWSURE_BASE_URL`. Test the mail, and
   `curl http://127.0.0.1:8080/api/health`. Leave `Strict-Transport-Security` out of the configuration of the
   proxy until you are sure that you stay: with it, browsers refuse the static site for a year if its certificate
   is missing or too old.
3. Let the DNS record lead to the server, and the AAAA record for IPv6 too if there is one. Then restart the proxy: it can
   get its certificate only now, and waits longer after each failed try. For some minutes the site may not open.
   Installed apps go on working.
4. Check it with `curl https://howsure.example/api/health`, then log in.
5. Leave the static site as it is, with the domain in its settings: it is the way back.

What people notice: whoever has used the site before sees the old one once more, as the browser has
stored it, and the new one from the next time on. If they open the link of a login mail in such a browser,
it says "Page not found": loading the page again helps.

**To go back**, let the DNS record lead to the static site again. Browsers show the version with accounts once
more, which cannot reach its server then, and after that the static one. The accounts stay on your server, and
work again if you return. GitHub renews the certificate of a domain only while it leads there: after a longer
time, HTTPS can take a while to work again.

## Your own image

`make image` in a copy of the repository builds the image as `howsure:dev`, and `make test-image` tries it out.
