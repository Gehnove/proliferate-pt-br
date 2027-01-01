# Proliferate em português (PT-BR)

Tradução não oficial para o português do Brasil do [Proliferate](https://github.com/cmiles7888/Proliferate), app gratuito de Magic: The Gathering (Commander) para PC.

Testada com o Proliferate **0.3.9** para Windows, versão ZIP.

## O que ela faz

- Mostra a carta com a imagem em português quando essa versão existe no Scryfall.
- Traduz o balão que abre ao passar o mouse na carta e o painel de detalhes (botão direito).
- Traduz menus, mesa de jogo, botões e avisos.
- Usa o tradutor embutido do Edge ou do Chrome para frases sem tradução pronta e avisa quando isso acontece.

Só muda o que aparece na tela. As regras, a IA e os decks não são alterados.

## Instalação fácil

1. Tenha o [Proliferate](https://proliferatemtg.com/download/#windows) na versão **ZIP**, já extraído no PC.
2. **[Baixe o instalador](https://github.com/Gehnove/proliferate-pt-br/raw/main/Instalador.zip)**, abra o ZIP e dê dois cliques em `Instalador.bat`.
3. Se o Windows mostrar um aviso, clique em **Mais informações** e em **Executar assim mesmo**.
4. Abra o jogo pelo atalho **Proliferate em portugues**, que aparece na Área de Trabalho.

O instalador procura o Proliferate no PC, baixa a tradução desta página, copia os arquivos e cria o atalho. Se não achar o jogo, ele pede para você arrastar o `Proliferate.exe` para a janela.

### Atualização automática

Abrindo pelo atalho, você não precisa fazer mais nada:

- **Saiu tradução nova:** o atalho baixa daqui e instala antes de abrir o jogo.
- **O Proliferate se atualizou:** a tradução é recolocada sozinha, mesmo se a atualização acontecer com o jogo aberto. Se a tela abrir em inglês, feche e abra de novo.

Enquanto você joga, uma janela pequena fica minimizada para fazer isso. Ela fecha sozinha uns minutos depois que você sai. Sem internet, o jogo abre com a tradução que já está no PC.

O passo a passo abaixo é a instalação manual, para quem preferir ou se o instalador não funcionar.

## Instalação manual, passo a passo

Você precisa de um PC com Windows 10 ou 11 e internet. Não precisa de conta no GitHub.

### 1. Baixe o jogo

1. Baixe o ZIP do Proliferate na [página oficial](https://proliferatemtg.com/download/#windows). Use o **ZIP**, não a versão da Microsoft Store: a pasta da Store é protegida, e a tradução não foi testada nela.
2. Clique com o botão direito no arquivo, escolha **Extrair Tudo** e use uma pasta simples, como `C:\Proliferate`.
3. Abra o `Proliferate.exe` uma vez, para ver se o jogo funciona, e feche.

### 2. Baixe a tradução

1. No topo desta página, clique no botão verde **Code** e depois em **Download ZIP**.
2. Clique com o botão direito no arquivo baixado e escolha **Extrair Tudo**. Não rode nada de dentro do ZIP sem extrair.

### 3. Junte os dois

Mova a pasta da tradução para dentro da pasta do jogo, junto do `Proliferate.exe`:

```
Proliferate
├── Proliferate.exe
├── app
├── home
├── runtime
└── proliferate-pt-br-main
    ├── Instalar.bat
    ├── Jogar em portugues.bat
    ├── Remover.bat
    └── ptbr
```

### 4. Instale

1. Feche o Proliferate.
2. Abra a pasta da tradução e dê dois cliques em `Instalar.bat`.
3. Se o Windows mostrar um aviso, clique em **Mais informações** e em **Executar assim mesmo**. Se quiser conferir antes, abra o `Instalar.bat` no Bloco de Notas: ele só copia arquivos para a pasta do jogo e acrescenta uma linha ao `index.html`.
4. Quando aparecer **"Pronto. Feche e abra o Proliferate."**, abra o jogo.

Deu certo se o menu da esquerda mostrar **Início, Jogar, Jogar com amigos**.

### 5. No primeiro uso

- **Espere cerca de 1 minuto.** As artes carregam aos poucos e depois trocam para português, quando essa versão existe.
- **Se o Edge perguntar "Traduzir a página do inglês?", não clique em Traduzir.** Escolha **Mais** e a opção de nunca traduzir este site.

## Se algo der errado

| Problema | O que fazer |
|---|---|
| "Nao encontrei o Proliferate aqui" | A pasta da tradução não está dentro da pasta do `Proliferate.exe`. Refaça o passo 3. |
| "Nao consegui gravar os arquivos" | Feche o jogo e rode de novo. Se continuar, mova o jogo para uma pasta sua, como `C:\Proliferate`. |
| O jogo continua em inglês | Feche todas as janelas do Proliferate e abra de novo. Se não mudar, rode o `Instalar.bat` outra vez. |
| As cartas aparecem sem arte | Veja se o [Scryfall](https://scryfall.com) abre no navegador. A rede ou a VPN pode estar bloqueando. |
| O jogo não abre e cria arquivos `hs_err_pid...log` | Abra um deles no Bloco de Notas. Se citar `ASProxy64.dll`, o conflito é com o Astrill VPN: abra o Astrill, segure **Ctrl**, clique no menu e use **Help > Uninstall LSP**. Depois reinicie o PC. |

## Atualizar ou remover

- **O jogo atualizou e voltou para o inglês:** a atualização troca os arquivos do jogo e tira a tradução. Rode o `Instalar.bat` de novo.
- **Para não precisar lembrar disso:** abra o jogo pelo `Jogar em portugues.bat`. Ele busca a tradução nova, reinstala e abre o Proliferate. Para ter um atalho, clique nele com o botão direito, **Enviar para**, **Área de trabalho**.
- **Saiu uma versão nova da tradução:** feche o jogo, baixe, troque a pasta e rode o `Instalar.bat`. Não precisa remover antes.
- **Voltar ao inglês:** feche o jogo e rode o `Remover.bat`.

## Limitações

- Cerca de 74% das cartas estão completas em português, 14% em parte, e 12% ainda não têm tradução. Muitas dessas são recentes: várias coleções a partir de 2024 não foram impressas em português.
- Quando a carta não existe em português, o texto é uma tradução nossa, montada com os termos das cartas oficiais. Não é um texto da Wizards.
- Cada linha é conferida com o texto atual em inglês (números, símbolos, habilidades e termos de regra). A linha que não bate fica em inglês, para não mostrar uma regra errada.
- Em caso de dúvida, vale o texto oficial em inglês.
- Algumas telas de ajuda, linhas do registro e perguntas montadas com o texto da carta ainda aparecem em inglês.
- Amigos que entram na partida pelo navegador não veem a tradução.

## Corrigir ou completar um texto

Edite `ptbr/interface.txt`. Cada linha tem o inglês, uma barra `|` e o português. `#` vale por um número e `*` por um nome ou trecho. Depois rode `Instalar.bat`.

## Arquivos

| Arquivo | Função |
|---|---|
| `ptbr/ptbr.js` | Início da tradução, painel fora da mesa e tradutor do navegador |
| `ptbr/balao.js` | Balão e painel de detalhes na mesa |
| `ptbr/imagens.js` | Troca da imagem pela versão em português |
| `ptbr/interface.js`, `interface.txt` | Menus, botões e avisos |
| `ptbr/cartas.json`, `tipos.json` | Nomes, tipos e textos das cartas |
| `ferramentas/gerar-cartas.py`, `frases.tsv`, `pecas.tsv` | Gera os dois arquivos acima; frases, gatilhos e custos traduzidos à mão |

## Créditos e licença

- [Proliferate](https://github.com/cmiles7888/Proliferate) (GPL-3.0-or-later).
- Textos das cartas em português: [Forge](https://github.com/Card-Forge/forge) (GPL-3.0), arquivo `cardnames-pt-BR.txt`, com adaptações. As mensagens do motor de regras também partem da tradução do Forge.
- Imagens: carregadas do [Scryfall](https://scryfall.com) pelo próprio jogo. Nenhuma imagem é distribuída aqui.
- Feito com ajuda do Claude, da Anthropic.

O código e os textos deste projeto usam a licença GPL-3.0-or-later (veja `LICENSE`).

Projeto de fãs, não oficial e gratuito. Não é aprovado nem endossado pela Wizards of the Coast, pelo Proliferate, pelo Forge ou pelo Scryfall. Magic: The Gathering, os nomes e os textos das cartas pertencem à Wizards of the Coast.
