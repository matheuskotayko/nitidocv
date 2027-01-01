# Design

## A ideia

Minimalista. A tela mostra o que a pessoa escreve e o que ela pode fazer agora, e mais nada. Sem tema,
metáfora, ilustração ou piada.

## Cores

Os valores ficam em [`theme.css`](src/app/styles/theme.css). Nenhuma outra cor é usada.

| Nome                    | Para quê                                                                                            |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `ink`                   | O que a pessoa escreveu e os títulos.                                                               |
| `muted`, `placeholder`  | Nome do campo, ajuda, ação secundária e exemplo dentro do campo.                                    |
| `line`, `outline`       | Linha embaixo de cada campo, e a mesma linha com o mouse em cima.                                   |
| `soft`                  | Branco frio, entre o verde e o azul: fundo em volta do currículo, no editor e na home, e do rodapé. |
| `accent`, `accent-dark` | Ação principal, botão de adicionar, foco e a marca de seção preenchida. É o único destaque.         |
| `accent-tint`           | Etiqueta de competência e texto selecionado.                                                        |
| `danger`, `danger-tint` | Erro e confirmação do que apaga dados.                                                              |

O verde nunca é fundo de seção nem cor de texto corrido. Se tudo é verde, nada se destaca.

Contraste mínimo de 4,5 para 1 em texto. A linha do campo é clara de propósito: quem mostra que ali se
escreve é o nome ao lado e o exemplo dentro, e o foco pinta a linha de verde.

Tema escuro não existe. As telas usam só os nomes acima, então ele pode entrar trocando os valores.

## Letra

Hanken Grotesk, servida pelo próprio site, em dois pesos: normal e médio. Título se separa do texto por
tamanho e espaço, não por peso.

## Formas

- **Campo** (`TextField`): nome à esquerda, valor à direita, linha embaixo. Sem caixa.
- **Botão** (`Button`): preenchido é a ação principal, e há um por tela. Os outros são só texto.
- **Cabeçalho do editor** (`EditorHeader`): as ações ficam na barra a partir de 1280 px. Em tela menor, vão
  para o menu Mais.
- **Item de lista** (`ItemList`): uma linha com o resumo. Abre um por vez, e só o aberto mostra como mover
  e remover.
- **Home**: os mesmos dois lados do editor, com a ação à esquerda e o currículo à direita, cortado embaixo.
  O conteúdo usa a largura da tela até 1600 px (`site.ts`).
- **Papel** (`PaperFrame`): o currículo aparece sempre no tamanho do A4, em escala.
- Ícone só para estado: seção preenchida, item aberto e remover etiqueta.

## Movimento

Trocas de cor de 150 ms e a rolagem até a seção. Quem pede menos movimento no sistema não vê nenhum dos
dois.

## Textos

- Frase curta, na língua de quem procura emprego. Termo técnico vem explicado.
- O título da home diz o que o site faz. O botão diz o que acontece. O erro diz o que houve e o que fazer.
- Nada de promessa: o formato ajuda a leitura, não garante entrevista.

## Não usar

- Cartão, sombra decorativa, degradê e vidro. A única sombra é a do menu aberto.
- Título gigante, fonte de efeito ou texto que tenta ser engraçado.
- Número da home sem dado real por trás.
