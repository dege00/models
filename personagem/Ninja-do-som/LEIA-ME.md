# Ninja do som

Segundo personagem do jogo. O modelo tá aprovado, essa é a versão final.

A ideia dele: rosto todo enfaixado, com as faixas se cruzando e desviando de um olho só, uma capa de chuva japonesa de palha nas costas (o nome dela é mino) e uma arma de som presa no braço direito, pertinho da mão. Sem bandana.

## O que tem aqui

- `ficha-4-vistas.png`: ele de frente, dos lados e de costas, com uns closes e as cores
- `previa-animacoes.mp4`: vídeo antigo, de antes da luta básica e da onda. Pra ver como tá agora, usa a prévia 3D. Tem a luta com a arma (normal, em câmera lenta e de outros ângulos), depois corrida, pulo, pulo duplo e esquiva
- `previa-troca.mp4`: ele virando tronco, igual o Ninja-com-poncho. A receita da fumaça e da queda tá em `particulas/troca-teletransporte`
- `modelo/ninja-do-som.glb`: o modelo 3D
- `texturas/cabeca.png`: as faixas da cabeça e o olho. É tudo desenhado, sem relevo
- `texturas/panos.png`: o camuflado do cachecol e da calça, e as faixas das canelas
- `texturas/palha.png`: a palha da capa
- `texturas/cores.png`: as cores do resto do modelo

## Animações

Ele tem as mesmas de todo ninja: corrida, pulo, luta básica e troca pelo tronco. O golpe de som é só dele.

## Como é o golpe de som

1. Soco com o braço da arma e depois uma cotovelada com o outro
2. Cruza o braço na frente e bate na placa com a mão esquerda, aí ela acorda
3. Puxa o braço pra trás enquanto a placa vibra
4. Solta o som com a placa virada pro inimigo: são quatro batidas, e o tranco empurra ele pra trás

A onda que sai da placa é a de anéis. Ela tá em `particulas/ondas-sonoras`. Os socos normais ficam sem partícula.

## Se for colocar no Studio

1. Vai em **File > Import** e escolhe o `.glb`
2. As partes têm os nomes do R15, igual o Ninja-com-poncho. Cachecol, capa de palha, cinto e arma vêm separados. As peças com `Pano` no nome são a calça e as faixas das canelas
3. A `PlacaDeSom` é a parte que vibra, por isso ela é uma peça solta da `ArmaDeSom`

Uns avisos:

- Ainda não testei no Studio
- O modelo vem parado, sem as juntas ligadas, e sem o contorno
- As medidas são as mesmas do Ninja-com-poncho, então dá pra trocar cabeça, tronco e perna entre eles mais pra frente
- Ele ainda lembra bastante o Dosu, de Naruto. Antes de mandar pro Roblox, tem que mudar mais coisa pra não dar problema de direito autoral
