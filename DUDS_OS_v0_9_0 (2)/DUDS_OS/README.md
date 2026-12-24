# DUDS.OS — Desktop Portfolio

Portfólio pessoal em formato de desktop interativo, com inspiração Y2K, Windows clássico e Frutiger Aero.

## Como executar

1. Extraia a pasta `DUDS_OS`.
2. Abra a pasta no Visual Studio Code.
3. Abra `index.html` no navegador (ou use a extensão Live Server).

Não há dependências nem instalação de bibliotecas. O projeto funciona localmente; a fonte externa usa Google Fonts quando há internet.

## Estrutura

```text
DUDS_OS/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── assets/
└── README.md
```

## Versão 0.3

- Janelas: arrastar, minimizar, maximizar, restaurar, fechar; Esc fecha.
- Explorador com os repositórios públicos, sincronizado pela API do GitHub (sem token).
- Configurações salvas no navegador.

## Pendências

LinkedIn, currículo, certificados, sons, ícones SVG próprios, wallpaper ilustrado.

## Créditos

Ícones modelados em 3D (`blender -b -P tools/render.py -- icons`). Wallpaper: imagem fornecida pelo autor do portfólio; confirmar o direito de uso antes de publicar.

♡ Web Audio API: todos os sons da interface são gerados no navegador, sem nenhum arquivo de áudio. Começam desligados; ative pelo alto-falante na barra de tarefas.
