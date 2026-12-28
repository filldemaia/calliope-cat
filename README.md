# Cal·líope 1.5.0

Obre https://calliope-cat.pages.dev/ i toca Enganxa i Escolta. Els tres punts permeten ajustar el ritme, obrir TXT i instal·lar el lector. Per defecte s’utilitza la veu catalana del dispositiu.

## Neus Blanc per a un dispositiu personal

Publica els set fitxers del lector i _worker.js a l’arrel de Cloudflare Pages. Obre https://calliope-cat.pages.dev/#vincula al navegador on faràs servir el lector. Configura DEVICE_ID amb l’identificador mostrat i ELEVENLABS_API_KEY com a secret de producció restringit a síntesi amb límit de crèdits. Torna a desplegar i recarrega el lector. No publiquis cap clau al repositori. Si esborres les galetes hauràs de tornar a vincular el dispositiu.

En prémer Escolta al dispositiu autoritzat, Cloudflare transmet el text per fragments a ElevenLabs. Cal accés a la veu i crèdits disponibles. Si s’esgoten, el dispositiu llegeix el fragment i torna a provar la Neus al següent. Es pot descarregar l’MP3 si la Neus ha llegit tot el text.
