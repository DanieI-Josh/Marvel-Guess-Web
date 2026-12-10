# Marvel Guess Web

[Jogar Marvel Guess na Vercel](https://marvel-guess-web.vercel.app) — acesso público, sem conta ou login.

Versão web independente do [aplicativo Android](https://github.com/DanieI-Josh/Marvel-Guess), feita para Josh e Cecília. Jogo de dedução com 100 personagens da Marvel e retratos locais, adaptado para celular e computador.

## Executar

Requer Node.js 20 ou superior. Sem dependências externas e sem etapa de compilação:

```sh
npm start
```

Abra http://127.0.0.1:4173. Para verificar as regras e os recursos:

```sh
npm test
```

Também é possível hospedar o conteúdo de `dist/` em qualquer hospedagem estática. Abra por HTTP/HTTPS, não diretamente por `file://`.

## Regras

Digite seu apelido e escolha um personagem na busca com foto. A busca aceita identidades e nomes em inglês, sem exigir acentos. O sistema compara gênero, tipo, origem, grupo e poderes com o personagem secreto.

- Verde ✓: igual. Nos grupos e poderes, os conjuntos são iguais independentemente da ordem.
- Amarelo ≈: algum grupo ou poder em comum, mas conjuntos diferentes.
- Vermelho ×: diferente, sem itens em comum.
- Partidas sem limite de tempo ou de palpites. Termina ao acertar ou confirmar a desistência.
- Começa com 1000 pontos possíveis. Cada erro reduz 50 até o mínimo de 100. Desistir vale zero.
- Palpites repetidos e nomes inválidos não contam.
- A duração é registrada apenas no histórico, incluindo o tempo com a página fechada.

## Dados locais

Apelido, recorde, partida em andamento e histórico usam `localStorage`, com prefixo `mg:`. Recarregar ou fechar a página preserva a partida. Os resultados são registrados uma vez por partida. O histórico exibe as 100 partidas mais recentes e o ranking as 10 melhores; os registros completos permanecem no armazenamento.

Não existe conta, ranking global nem WebService nesta versão. Cada navegador e endereço de hospedagem tem seus próprios dados. Limpar os dados do site remove o progresso. Se o armazenamento estiver bloqueado, o jogo funciona na sessão e mostra um aviso. Os recursos visuais são locais, sem dependência de CDN; o primeiro carregamento e as atualizações da página precisam da hospedagem disponível.

## Estrutura

- `dist/index.html`, `style.css`, `app.mjs`: interface responsiva, pesquisa com teclado e histórico.
- `dist/game.mjs`: busca, comparação, pontuação e estado da partida.
- `dist/assets/`: catálogo, retratos, fundo, fonte e licenças.
- `tests/`: verificações das regras e integridade dos 100 personagens.
- `serve.mjs`: servidor de arquivos para desenvolvimento, sem API ou banco.
- `.openai/hosting.json`: configuração da hospedagem Sites.

## Créditos

Projeto de fãs sem vínculo com a Marvel. Personagens, marcas e ilustrações pertencem aos respectivos titulares. Atributos simplificados de diferentes fases dos quadrinhos; seleção editorial de personagens conhecidos, sem ranking oficial.

Os retratos e suas fontes estão em `dist/assets/fontes-retratos.json`, reaproveitados do app Android, com a licença do repositório Superhero API em `dist/assets/licencas/`. A fonte Bangers e sua licença SIL OFL ficam em `dist/assets/fonts/`. Fundo: [arte Marvel Comics de Patrick Gleason](https://terrigen-cdn-dev.marvel.com/content/prod/1x/gleasonmarvel_promo-final_updated.jpg). Referência de composição: modo clássico do Narutodle.
