# Troca pelo tronco

O ninja leva o golpe, vira tronco e aparece do lado. A fumaça sai da madeira e vai até ele, mostrando pra onde ele foi.

## O que tem aqui

- `previa-troca.mp4`: assiste esse primeiro, tem câmera lenta e outro ângulo
- `faixa_fio`, `faixa_nuvem` e `faixa_cheia`: as 6 imagens da fumaça, com fundo transparente
- `faixas.js`: a receita da fumaça
- `queda-do-tronco.js`: a receita do tronco caindo, com gravidade

O modelo do tronco e o da kunai tão em `personagem/Ninja-com-poncho/modelo`.

Ainda não é efeito pronto do Roblox. As imagens já dá pra usar, mas o movimento tem que ser refeito no Studio.

## O que acontece, na ordem

O tempo conta a partir do golpe.

| Quando | O que rola | Nome na receita |
|---|---|---|
| 0 s | 11 faixas cobrem o ninja, com umas brechas | `brecha` |
| 0,16 s | sai o ninja e entra o tronco, meio inclinado no ar | |
| 0,1 a 1,1 s | 5 faixas saem do tronco e vão se enrolar no ninja | `fluxo` |
| 0,34 s | o ninja aparece agachado, a uns 5 studs do tronco | `brecha` |
| 0,34 a 1,9 s | 7 faixas giram em volta dele e somem | `faixas` |
| 0,73 s | o tronco bate no chão, tomba e rola um pouco | `batida` |
| 2,76 s | o tronco some | `brecha` |
