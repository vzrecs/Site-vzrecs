# Mídia do carrossel Conteúdo

Os originais `conteudo-{01,03,04,05}-hq.mp4` e suas capas JPG foram preservados para desktop e futuras exportações. Todos os arquivos necessários estão no projeto.

## Derivados para mobile

- MP4 com H.264 High nível 3.1, `yuv420p`, 540 × 960 e 29,97 fps (mesma taxa dos originais).
- Duração integral preservada, sem áudio ou trilhas de timecode.
- `faststart`: índice `moov` antes de `mdat`, permitindo iniciar antes de baixar o arquivo inteiro.
- CRF 22, preset slow, pico de 1,8 Mbps e keyframes a cada 2 segundos.
- Capas WebP com largura de 540 px, qualidade 82 e proporção original. A capa 03 mede 540 × 720; as outras, 540 × 960. O enquadramento é feito com `object-fit: cover` dentro do card de dimensão reservada.

| Arquivo | MP4 original | MP4 mobile | JPG original | WebP |
| --- | ---: | ---: | ---: | ---: |
| 01 | 4.917.956 B | 2.211.919 B | 86.821 B | 35.338 B |
| 03 | 8.737.428 B | 2.183.362 B | 85.838 B | 20.820 B |
| 04 | 4.709.165 B | 1.273.849 B | 78.653 B | 22.594 B |
| 05 | 3.159.144 B | 1.327.564 B | 65.432 B | 26.968 B |

Vídeos: de 21,52 MB para 7,00 MB (redução de 67,5%). Capas: de 316,7 KB para 105,7 KB (redução de 66,6%). Isso é o total do conjunto; o carrossel deve solicitar apenas a mídia próxima da área visível.

## Interação e validação

No mobile, o carrossel é substituído por `O video.mp4`. O arquivo público preserva o stream H.264 original de 720 × 1280 sem recompressão, recebeu apenas `faststart` e uma capa WebP de 720 × 1280. Ele começa a reproduzir junto com o site, permanece em loop, não exibe controles e mantém o quadro completo em 9:16.

No desktop, o carrossel continua usando Bia, Carla, Diego, Mariam e Mateus na ordem da pasta. Uma sequência com a repetição do primeiro card mantém a passagem contínua após o quinto vídeo sem duplicar todos os players.

Regressão: `node scripts/test-content-carousel.cjs`, com Playwright disponível no ambiente (ou `PLAYWRIGHT_MODULE` apontando para sua instalação) e servidor local na porta 3000. `TEST_URL` permite outro endereço. Testado no Chrome com eventos de toque emulados em 320, 390 e 430 px: toque, arraste iniciado no vídeo, parada exata ao soltar, novo gesto nos dois sentidos, passagem entre sequências, ausência de clique acidental, rolagem vertical e retorno à seção sem reinício. Também validados desktop 1440 px, movimento reduzido e carregamento atrasado após sair da tela. Não substitui teste em um aparelho iOS físico.

O build de produção passou com desenvolvimento ativo. A separação de `.next-dev` e `.next` corrigiu o HTML que referenciava CSS/JS ausentes; os oito assets referenciados retornaram HTTP 200 após o build.

## Regerar e validar

Execute `node scripts/optimize-content-media.cjs /caminho/para/ffmpeg` com um FFmpeg que inclua libx264. O script usa o `sharp` já presente na instalação do Next.js e sobrescreve somente os derivados mobile e WebP.

Na geração de 10/09/2026 foi usado um FFmpeg completo já disponível no cache local; nenhuma dependência foi adicionada ao projeto. Os quatro MP4 foram decodificados integralmente sem erros. Verificados codec, dimensões, taxa de quadros, duração e posição do índice. Comparação SSIM com os originais redimensionados para 540 × 960: 0,9897 / 0,9861 / 0,9861 / 0,9907. A inspeção de quadros lado a lado confirmou enquadramento, cores e legibilidade das legendas, com redução discreta do ruído de compressão/grão.

## Atualização de 01/12/2026

O carrossel desktop contém oito vídeos: os cinco anteriores, seguidos de Angheline, Nádia e Savana. As três adições usam os streams H.264 originais em 1080 × 1920, com faststart e sem a trilha de timecode. Cada vídeo novo tem uma capa WebP. O primeiro card continua repetido ao final para manter o loop; o movimento calcula a distância a partir da quantidade de vídeos.

No mobile, o arquivo ativo é `conteudo-novos/o-video-mobile-20261201.mp4`, em 720 × 1280, com aproximadamente 31 segundos. A sequência preserva o vídeo mobile anterior e acrescenta Angheline, Nádia e Savana, nessa ordem. Apenas os novos trechos foram redimensionados; o trecho anterior foi concatenado sem recompressão. O arquivo anterior permanece preservado e a capa inicial continua a mesma.

Para reproduzir a atualização: `node scripts/add-december-carousel.cjs caminho/para/ffmpeg.exe`. O script sempre parte do vídeo mobile anterior, evitando adicionar os trechos duas vezes.

### Nova ordem mobile

A versão ativa passou a ser `o-video-mobile-20261201-v2.mp4`: Savana → Nádia → montagem mobile anterior → Angheline. A capa e o fundo de espera agora mostram Savana. A montagem anterior mantém sua sequência interna; os blocos foram reorganizados. O desktop mantém a ordem anterior.

### Embaralhamento dos oito clipes mobile

O arquivo ativo agora é `o-video-mobile-20261201-v3.mp4`. Os cinco clipes da montagem original foram separados nos quadros 0, 95, 190, 271, 352 e 492 e intercalados com as adições: Savana → original 4 → Angheline → original 2 → original 5 → Nádia → original 1 → original 3. Os cortes internos de cada clipe foram preservados. Para cortes precisos, os trechos antigos foram recodificados em H.264 CRF 18 mantendo 720 × 1280 e 29,97 fps. O desktop continua inalterado.

## Versão atual — sete vídeos da pasta 01-12

Esta seção substitui as instruções das versões anteriores do carrossel. A fonte atual é exclusivamente `05-assets-selecionados/01-12 atualização`. Ordem no desktop e no vídeo mobile: Savana site → MGH → Nádia → Angheline → Diego → Carla → Mateus.

Arquivos ativos em `public/assets/videos/carrossel-01-12-v4`: sete MP4 individuais, sete capas WebP e `mobile.mp4` com a concatenação dos sete vídeos, na mesma ordem. A primeira capa é Savana. A aparência, a velocidade de movimento, o loop e a reprodução automática foram mantidos.

Os derivados são H.264 High nível 3.1, 720 × 1280, 29,97 fps, yuv420p, CRF 23, preset slow, maxrate 1,8 Mbps, buffer 3,6 Mbps, GOP 60 e faststart, sem áudio/timecode. Os originais permanecem intactos. O mobile usa concatenação dos derivados sem outra recompressão e dura 29,66 segundos (889 quadros).

| Conjunto de vídeo | Anterior | Atual |
| --- | ---: | ---: |
| Desktop, soma dos vídeos únicos | 29,47 MiB | 5,05 MiB |
| Vídeo mobile | 13,96 MiB | 5,05 MiB |

Reduções aproximadas: 83% no desktop e 64% no mobile. São tamanhos dos arquivos completos, sem capas e sem considerar cache ou carregamento parcial. A taxa média total do mobile é 1,427 Mbps.

Regerar: `node scripts/build-current-carousel.cjs caminho/para/ffmpeg.exe`. Use este script para a versão atual; `add-december-carousel.cjs` pertence às versões anteriores. A ordem do script e a lista de `ContentVideoCarousel.tsx` devem continuar iguais.

Validação: decodificação integral do MP4 mobile sem erros, conferência por hash do primeiro quadro de cada um dos sete trechos na posição exata da montagem, verificação TypeScript e teste do carrossel em Chrome desktop e mobile emulado.

### Reprodução ao rolar a página

No desktop, a velocidade horizontal aumentou em 25% em relação à versão anterior (o multiplicador passou de 1,25 para 1,5625). A velocidade de reprodução dos vídeos permanece normal.

No mobile, `useMobileShowcasePlayback` controla a montagem por proximidade, com margem de 80 px acima e abaixo da tela. Fora dessa área o vídeo pausa e volta ao tempo zero; ao se aproximar novamente ele reproduz do início. A aba oculta também pausa e zera. O arquivo usa preload metadata e reaproveita o cache; o reinício não exige novo download. O hook de reprodução contínua continua exclusivo do carrossel desktop neste componente.

### Correções de continuidade e desempenho do carrossel desktop

O desktop mantém a última velocidade aprovada (multiplicador 3,0517578125). A faixa usa Web Animations API com transform translate3d linear, sem atualizações de layout por quadro, e preserva a fase ao redimensionar. O loop repete os três primeiros cards, cobrindo toda a área de 2,6 cards no reinício. A faixa pausa fora da área próxima, em aba oculta e com preferência por movimento reduzido.

Somente os vídeos próximos da área visível reproduzem; os demais pausam. Cards repetidos compartilham um relógio para evitar diferenças de tempo no fechamento do loop. Os arquivos de vídeo seguem em 29,97 fps, sem reconversão.

Validação local: build de produção sem erros, posições da passagem do loop coincidentes com diferença inferior a 0,01 px, cobertura final de 149 px além da borda no viewport testado, fase preservada no resize e movimento reduzido respeitado. O teste automatizado Chromium com vídeos ativos mediu aproximadamente 29,97 callbacks requestAnimationFrame/s; com os vídeos ocultos, cerca de 59 fps. Portanto, a implementação permite movimento no compositor na frequência do dispositivo, mas 60 fps com vídeos ativos ainda não foi confirmado neste ambiente. Não confundir a taxa dos vídeos com a frequência de renderização da interface.
