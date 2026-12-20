"""Demo çekimi için bir öğrencinin ilk giriş durumunu sıfırlar.

Sıfırlanan: sınıf seçimi, Öğrenme Profili test geçmişi ve öğrenme motorundaki ders/sohbet
geçmişi (risk, duygu, yanlış serisi). Böylece ilk girişte sınıf sorulur, test açılır ve
ders sakin başlar. Kalan: günlük check-in grafiği ve veli-öğretmen mesajları.

Backend açık olmalı (http://localhost:8000). Kullanım:
    backend/.venv/Scripts/python tools/demo_sifirla.py [hesap_id]   (varsayılan: ayse)

Sınıf ve test anahtarları silinmez, null yapılır: açık kalan eski sekmeler yerel
kopyalarını geri yükleyemez ve null'u alıp kendilerini de sıfırlar.
"""
import os
import sys
from urllib.parse import quote

import httpx

API = os.environ.get("KITABIM_API", "http://localhost:8000")
hesap = sys.argv[1] if len(sys.argv) > 1 else "ayse"

with httpx.Client(base_url=API, timeout=10) as c:
    r = c.post("/auth/demo", json={"kullanici": hesap})
    r.raise_for_status()
    token, account = r.json()["token"], r.json()["account"]
    h = {"Authorization": f"Bearer {token}"}
    for key in (f"mg.grade.{hesap}", f"mg.pretestHistory.{hesap}"):
        c.put(f"/kv/{quote(key)}", json={"value": None}, headers=h).raise_for_status()
    ogrenci = account.get("ogrenci_kimligi") or hesap
    c.post(f"/students/{quote(ogrenci)}/reset", headers=h).raise_for_status()
    c.post("/auth/logout", headers=h)

print(f"{hesap}: sınıf, test ve ders geçmişi sıfırlandı")
