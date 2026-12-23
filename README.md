# Stickworld

Motor de animação de stickmans para vídeos de YouTube: personagens, mundo, vozes, música e efeitos.

## Instalar

Precisa de Node 22, Python 3 e ffmpeg. Depois:

    ./setup.sh

O modelo de voz (Kokoro, 325 MB) não cabe no GitHub; o `setup.sh` descarrega-o.

## Fazer um vídeo

Cada episódio é uma pasta em `episodes/` com `script.json` (falas e vozes) e `film.js` (planos, movimentos e câmara).

    python3 lib/voice.py mala        # vozes
    node render.js mala              # imagem
    python3 lib/sound.py mala        # música, efeitos e mistura
    ffmpeg -y -i episodes/mala/video.mp4 -i episodes/mala/mix.wav -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart out/the_suitcase.mp4

- `node check.js mala`: verifica saltos nos movimentos e pés a deslizar.
- `node render.js mala --stills 2.4,7 --cols 2 --tw 1000 --out teste.png`: vê só alguns momentos.
- `node sheets/make2.js elenco` (ou `expressoes`, `poses`, `mundo`): refaz as folhas.

## Pastas

- `lib/chars.js`: personagens (Kito, Zeca, Luna, Maya, Prof. Alves, Seu Mário, Dona Rosa, Vítor, Officer Dias)
- `lib/rig.js`, `lib/poses.js`: corpo, andar, correr e poses
- `lib/ville.js`: mundo (rua, bairro, praça, mercado, escola, corredor; dia, pôr do sol e noite)
- `lib/items.js`, `lib/fx.js`: objetos e efeitos visuais
- `out/`: vídeos prontos
- `arquivo/`, `episodes/hotdog/`: primeira versão, com o elenco antigo. O episódio `hotdog` já não corre com o elenco novo.

Efeitos sonoros: freesound.org, licença CC0 (`assets/sfx/CREDITS.md`).
