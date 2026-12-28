# Cal·líope 1.6.0

Obre https://calliope-cat.pages.dev/ i inicia la sessió personal o continua amb la veu catalana del dispositiu. Enganxa un text i prem Escolta. Els tres punts permeten ajustar el ritme, obrir TXT i tancar la sessió.

## Desplegament personal

Publica el contingut del ZIP a Cloudflare Pages, amb _worker.js a l’arrel. Configura dos secrets de producció i torna a desplegar. No incloguis secrets al codi ni al ZIP.

- OWNER_PASSWORD és una contrasenya única, aleatòria, de 16 a 256 caràcters per a l’usuari filldemaia. Canviar-la invalida totes les sessions. La galeta HttpOnly dura 30 dies.
- ELEVENLABS_API_KEY ha de tenir només permís de síntesi i un límit de crèdits.

En prémer Escolta amb la sessió activa i el servei configurat, Cloudflare transmet el text per fragments a ElevenLabs. La Neus requereix accés a la biblioteca per API. Si el pla no ho permet, el lector prova Talia i després la veu del dispositiu. Si falten crèdits, llegeix localment i torna a provar la Neus al fragment següent. Només s’ofereix l’MP3 si tots els fragments són d’ElevenLabs.
