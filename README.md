# Tarjeta navideña con luces

Proyecto con Flask, HTML, CSS, JavaScript y Canvas.

- Escribes el nombre de quien la recibe y una frase.
- Se abre con árbol, luces que parpadean (4 modos), nieve y música (Jingle Bells sintetizada).
- "Copiar enlace" genera una URL para enviar la tarjeta por WhatsApp.

## Probar en tu computadora
    python -m venv .venv
    source .venv/bin/activate        # En Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    python app.py
Abre http://127.0.0.1:5000

## Subir a GitHub
    git init
    git add .
    git commit -m "Tarjeta navideña"
    git branch -M main
    git remote add origin https://github.com/TU_USUARIO/tarjeta-navidena.git
    git push -u origin main

## Publicar en Render
1. Entra a render.com e inicia sesión con GitHub.
2. New + > Web Service > elige el repositorio.
3. Runtime: Python 3. Build Command: `pip install -r requirements.txt`
4. Start Command: `gunicorn app:app`
5. Plan Free > Create Web Service.
6. Cuando termine, copia el link (https://tarjeta-navidena.onrender.com) y entrégalo como evidencia.

Nota: en el plan gratuito la primera visita puede tardar ~1 minuto en despertar.
