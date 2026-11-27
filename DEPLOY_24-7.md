# NUR ZIKR botın 24/7 islettiriw (Ubuntu VPS)

Aldın VS Code taǵı (kompyuterdegi) bottı **toqtatıń** (Ctrl+C). Eki nusqa birge islese, 409 qátelik shıǵadı.

## 1. Server alıw
- Ubuntu 22.04 yamasa 24.04, 1 CPU hám 512 MB-1 GB RAM jetkilikli.
- Ózbekstanda Uzcard/Humo/Payme menen tólew ushın jergilikli VDS/VPS (mısalı tcloud.uz) bar. Bahasın saytınan tekseriń.
- Ulıwma hosting (shared) kerek emes, bot toqtamay islep turıwı ushın VDS/VPS alıń.

## 2. Servergе kiriw hám tayarlaw
```
ssh root@SERVER_IP
apt update && apt install -y python3 python3-venv
adduser --system --group --home /opt/nurzikr nurzikr
```

## 3. Fayllardı kóshiriw (óz kompyuterińizden, fayllar turǵan papkada)
```
scp bot.py hadislar.json requirements.txt env.example root@SERVER_IP:/opt/nurzikr/
scp nurzikr-bot.service root@SERVER_IP:/etc/systemd/system/
```

## 4. Serverde sazlaw
```
cd /opt/nurzikr
cp env.example .env
nano .env          # BOT_TOKEN hám WEBAPP_URL di jazıń, Ctrl+O, Enter, Ctrl+X
chmod 600 .env
python3 -m venv venv
venv/bin/pip install -r requirements.txt
chown -R nurzikr:nurzikr /opt/nurzikr
```

## 5. Iske túsiriw (kompyuter óshse de, server qayta júklense de ózi turadı)
```
systemctl daemon-reload
systemctl enable --now nurzikr-bot
systemctl status nurzikr-bot
```

## 6. Qadaǵalaw
- Jazıwlar: `journalctl -u nurzikr-bot -f`
- Telegramda botqa `/start` jazıp tekseriń. ADMIN_ID di .env qa qossańız, `/stats` obunashı sanın kórsetedi.

## 7. Jańalaw
Jańa bot.py di `scp` penen kóshirip: `systemctl restart nurzikr-bot`

## Qáwipsizlik
- `.env` hám tokendi GitHub qa jüklemeń.
- Obunashılar tizimi: `/opt/nurzikr/subscribers.json`. Ara-tura nusqasın saqlap turıń.
- Token sızıp ketse: @BotFather da `/revoke`, keyin .env di jańalap `systemctl restart nurzikr-bot`.
