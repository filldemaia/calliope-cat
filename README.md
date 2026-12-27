# Veu 1.2.0

Per defecte la Neus llegeix fragments de fins a 320 caràcters. Obre Configuració d’ElevenLabs i introdueix una clau restringida a síntesi per a aquesta pestanya. Quan la quota no arriba per a un fragment, el dispositiu el llegeix en català i el següent torna a intentar la Neus. Una clau incorrecta o un pla incompatible aturen la lectura. L’MP3 complet només està disponible quan tots els fragments són de la Neus.

Amb ElevenReader pots copiar el text i obrir ElevenReader, on cal enganxar-lo i triar la veu. També pots compartir-lo amb una aplicació compatible. Per escoltar des de Veu, tria ElevenLabs · compte, introdueix una clau amb permisos de lectura de veus i síntesi, carrega la llista i tria una veu. La llista no garanteix accés a totes les veus.

Lector de textos en català per a mòbil. Obre un TXT o enganxa text, selecciona una veu i prem Escolta. La velocitat de la veu del dispositiu canvia al fragment següent. Android pot interrompre la lectura en segon pla o limitar la pausa segons el motor.

## Instal·lació

Publica el contingut de la release a Cloudflare Pages amb Direct Upload. En un projecte connectat a Git usa la carpeta arrel com a directori de sortida i cap ordre de compilació. A Chrome per a Android obre l’adreça HTTPS i toca Instal·la. En local executa python3 -m http.server 8000 i obre http://localhost:8000.

## Veus i privacitat

La interfície es desa per obrir-la sense connexió. La lectura gratuïta necessita una veu catalana disponible al navegador. Només les veus locals funcionen sense xarxa. El motor de veu pot enviar text al seu proveïdor.

Neus Blanc fa servir l’identificador WDbZGJe5xYJHI4UYxghP amb Eleven v4. L’accés depèn del compte i de la disponibilitat de la veu. La biblioteca requereix un pla de pagament. Si cal, afegeix la veu al teu compte d’ElevenLabs abans d’utilitzar-la. L’opció Altra veu admet altres identificadors compatibles amb el català.

La pàgina és pública si la publiques a Pages. Utilitza la teva pròpia còpia de confiança. La clau de cada usuari només s’introdueix al seu navegador. Restringeix-la a síntesi de veu i, si carregues la llista, lectura de veus i fixa un límit de despesa. No la pugis mai al repositori. L’aplicació envia text i clau directament a ElevenLabs quan confirmes la generació. Aturar-la no anul·la els càrrecs de peticions ja enviades. Descarrega l’MP3 abans de canviar de text, de veu o de tancar la pestanya.

