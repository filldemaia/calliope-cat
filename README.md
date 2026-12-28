# Cal·líope 1.7.0

Obre https://calliope-cat.pages.dev/, enganxa el text i prem Escolta. Tothom comparteix la quota disponible sense iniciar sessió. El menú permet ajustar el ritme, obrir un TXT i instal·lar el lector.

En prémer Escolta, el navegador envia fragments de fins a 220 caràcters a Cloudflare per sintetitzar-los amb ElevenLabs. Evita els textos confidencials. El lector prova la Neus i, si el pla no admet la veu, prova Talia. Si la síntesi falla utilitza la veu catalana del dispositiu. Quan falten crèdits, torna a provar el servei al fragment següent. Si tot el text s’ha sintetitzat al servidor es pot descarregar l’MP3.

## Publicació

Desplega el ZIP a Cloudflare Pages amb _worker.js a l’arrel. Configura ELEVENLABS_API_KEY com a secret de producció i torna a desplegar. Restringeix la clau a text a veu i limita els crèdits per període. L’accés és públic i una sola persona podria esgotar tota la quota. No incloguis la clau al codi ni al ZIP. Sense clau, el lector recorre a la síntesi del dispositiu.
