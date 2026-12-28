# Cal·líope 1.4.0

Obre https://calliope-cat.pages.dev/ i toca Enganxa i Escolta. La lectura funciona sense clau si el navegador disposa de veu en català. La pausa reprèn des de l’última paraula indicada pel motor o des del principi del fragment si el motor no indica la posició.

Els tres punts donen accés al ritme, als TXT i a la configuració opcional de la Neus. La integració d’ElevenLabs requereix accés de pagament a la veu. Utilitza una clau restringida a síntesi amb límit de despesa. Només es manté a la pestanya actual. El text es tramet a ElevenLabs després de confirmar-ho. Quan la quota no arriba per a un fragment es llegeix amb el dispositiu i el següent torna a intentar la Neus. Els MP3 es poden descarregar quan tots els fragments són de la Neus.

Per publicar a Cloudflare Pages, puja el ZIP de la versió. Per executar en local utilitza python3 -m http.server 8000 i obre http://localhost:8000.
