# Meu Financeiro — Jhennifer

App PWA local de controle financeiro, com cinco abas: **Painel, Gastos, Dívidas, Metas e Reserva**. Tema escuro (preto, roxo e violeta), em português, pensado para Android. Funciona offline depois da primeira visita.

## Começa vazio
O app não traz mais dados de exemplo. Quem já tinha dados salvos neste navegador continua com eles.

## Rodar no Termux
```bash
termux-setup-storage
cd ~/storage/downloads/CONTROLE-FINANCEIRO-JHENNIFER
python -m http.server 8080
```
Abra `http://127.0.0.1:8080` no Chrome, recarregue duas vezes e use **Adicionar à tela inicial**. Mantenha o Termux aberto enquanto usar.

## Como o saldo é calculado
Disponível = salário − (gastos + dívidas do mês) − valores guardados no mês. Cada lançamento conta uma única vez; marcar como pago não desconta de novo.

## Dados
Ficam no navegador (`localStorage`). Use **Backup** no Painel de vez em quando; **Restaurar** recupera o arquivo.

## Metas com foto (atualização)
- Cada desejo pode ter uma **foto** (câmera ou galeria); ela é reduzida e salva no aparelho, funciona offline e entra no Backup.
- Cartões grandes com imagem, prioridade, progresso e quanto falta; resumo geral no topo e filtros Todas / Em andamento / Conquistadas.
- Prazo opcional: o app calcula quanto guardar por mês e avisa se está acima do seu disponível.
- Atalhos de valor (+25, +50, +100 e "Falta tudo") ao guardar dinheiro; aviso ao conquistar a meta.

## Indicativo de cores
- **Verde:** valores positivos, salário, contas pagas, reserva e saldo saudável.
- **Amarelo:** atenção — saldo abaixo de 10% do salário, conta vencendo em até 3 dias, renda entre 60% e 80% comprometida, quanto falta numa meta.
- **Vermelho:** valores negativos, despesas, contas a pagar, atrasadas (cartão com fundo vermelho) e saldo negativo.
- O cartão de saldo muda de cor (verde, amarelo ou vermelho), a barra de renda comprometida vai de verde a vermelho, e uma bolinha vermelha aparece nas abas Gastos/Dívidas quando há conta atrasada.

## Gastos e dívidas: adiar ou desconsiderar
Toque nos três pontinhos (⋯) de qualquer conta:
- **Adiar para o próximo mês:** a conta passa a vencer um mês depois (aparece como "adiada") e sai deste mês.
- **Desconsiderar:** a conta continua na lista, mas **não entra nos cálculos** (saldo, % da renda, dívidas pendentes). **Voltar a considerar** desfaz.
- Se o saldo ficar negativo, o Painel sugere qual conta adiar, com um botão de atalho.

## Metas: ajustar a imagem
Ao adicionar ou editar uma meta, arraste a foto para reposicionar, use o controle de zoom e **Resetar** ou **Trocar foto**. O enquadramento fica salvo e aparece igual no cartão da meta.

## Relatório em PDF
- No Painel (botão **📄 Relatório em PDF**) ou na aba Gastos. Funciona offline: o PDF é montado no próprio celular.
- Traz o resumo do mês (salário, gastos, pago, a pagar, disponível, dívidas, % da renda), a relação de gastos e dívidas com situação (paga, pendente, atrasada, adiada), as contas desconsideradas à parte e observação opcional.
- **Baixar PDF** salva em Downloads; **Compartilhar** abre o WhatsApp, e-mail etc. O relatório é do mês exibido no topo do app.

## Se a versão nova não aparecer
O Chrome pode guardar arquivos antigos. Esta build já força a conferência com o servidor a cada abertura (arquivos com `?v=9` e service worker v9). Se mesmo assim a tela antiga continuar, limpe só **Imagens e arquivos armazenados em cache** nas configurações do Chrome, sem marcar cookies e dados de sites, para não perder seus dados.

## Versão para tablet (build 10)
- **Tema:** Dark AMOLED (preto puro, padrão) ou Escuro (cinza). Toque no botão 🌑/🌗 no topo para alternar; a escolha fica salva.
- **Tablet:** a partir de 768 px de largura o menu vai para a lateral esquerda, o texto e os botões ficam maiores e as listas se organizam em colunas. Funciona também com o tablet deitado. No celular continua como antes.
- **Vencimento opcional:** ao criar ou editar uma conta, a data pode ficar em branco. A conta fica no mês que está aberto, aparece como "sem vencimento" e nunca é marcada como atrasada.
- **Duplicar:** no menu ⋯ da conta, **Duplicar para o próximo mês**. Dá para repetir em vários meses seguidos (até 24); o app não cria cópia se já existir uma igual no mês.
- O botão do relatório agora se chama apenas "Relatório em PDF".

## Visual neutro estilo dashboard (build 11)
- O roxo saiu do app inteiro (telas, ícone e PDF): fundo preto/cinza, cartões planos com borda fina, botões claros e ícones de traço.
- **Só os valores têm cor:** verde (positivo/pago), amarelo (atenção) e vermelho (negativo/a pagar), inclusive nos selos (ex.: "Saudável", "69%"), no gráfico e nas barras.
- Novo no Painel: gráfico **Gastos ao longo do mês** (acumulado, com a linha do salário e o marcador "Hoje") e **Gastos por categoria**.
- No tablet, menu lateral com marca, rótulo "Menu" e itens com ícone, como nos painéis de controle; no celular, barra inferior com os mesmos ícones.

## Arrastar imagem para a meta
- Ao criar ou editar uma meta, **arraste uma imagem** (ou qualquer arquivo de imagem) para o quadro da foto, ou para qualquer parte da janela aberta. O quadro avisa "Solte a imagem aqui". Também dá para **colar** (Ctrl+V) uma imagem copiada, e continua valendo tocar no quadro para escolher da galeria ou da câmera.
- No tablet, arrastar de outro app funciona quando os dois estão abertos em tela dividida. Arquivos soltos fora do quadro não abrem mais por cima do app.

## Versão PC (build 13)
O mesmo app funciona no celular, no tablet e no computador; a partir de 1100 px de largura vira painel de controle.
- **Menu lateral completo:** busca (tecla `/`), grupos Plataforma e Sistema, **Próximos vencimentos** e cartão da usuária.
- **Painel em grade:** 4 indicadores (disponível, despesas, dívidas, reservado) com comparação **vs mês anterior**; gráfico **interativo** (passe o mouse ou toque para ver data e valor acumulado); **Situação das contas** em abas (Situação, Categoria, Tipo); **Gastos nos últimos 6 meses** em barras com a linha do salário.
- **Gastos e Dívidas em tabela** (no PC) com ordenação por coluna, filtros (Todos, Pendentes, Pagos, Atrasados) e filtro por texto. No celular continuam como cartões.
- **Limite por categoria:** toque numa categoria para definir o limite mensal; a barra muda de cor (verde, amarelo, vermelho) e o app avisa quando passa.
- **Busca global** (`/` ou Ctrl+K) em todos os meses e nas metas; Enter abre o primeiro resultado.
- **Configurações** (salário, meta da reserva, tema, sons, relatório, planilha, backup) e **planilha CSV** dos gastos e das dívidas.
- **Atalhos:** `/` buscar, `N` novo, `1` a `5` trocar de tela, `[` e `]` mudar de mês, `Esc` fechar.
- **Metas:** os valores que faltam agora aparecem em **lilás** (a prioridade média também).

## Sincronização na nuvem (build 14)
Use os mesmos dados no celular, no tablet e no PC. O app continua funcionando sem internet; a nuvem só espelha e junta as mudanças (a edição mais recente de cada conta vence; exclusões são lembradas).
Configurações → **Sincronização na nuvem**. Passo a passo completo no arquivo **NUVEM-PASSO-A-PASSO.md** (conta gratuita no Supabase, um código SQL para colar e a chave pública).
- Primeiro aparelho: cria a conta e envia os dados. Outros: **Entrar** com o mesmo e-mail e senha (dá para colar o "código de conexão" para não digitar o endereço e a chave).
- Aparelho novo baixa a nuvem; aparelho com dados pergunta se prefere juntar, usar a nuvem ou usar o aparelho.
- Sincroniza ao salvar, ao abrir/voltar para o app, ao recuperar a internet e a cada 45 s. Com um formulário aberto, espera fechar.
- Tema e sons ficam só em cada aparelho.
- Para poupar a cota de tráfego do plano gratuito, o app confere só a data da última gravação (poucos bytes) e **só baixa os dados quando algo mudou**.


## Build 17
- **Gastos fixos:** marque "Gasto fixo" ao lançar, ou use "＋ Novo fixo" na aba Gastos. Repete todo mês; dá para editar ou parar.
- **Cartões de crédito** (aba Dívidas): limite, disponível, a pagar no mês, compras parceladas e "Pagar fatura".
- **Temas:** AMOLED, Escuro, Rosa claro e Roxo/lilás.
- **Perfis:** toque em "Olá, ..." no topo. Cada perfil tem dados separados neste navegador; não há senha.
- **Zerar dados:** em Configurações; pede a palavra ZERAR e baixa um backup antes.
- Se usa a nuvem, atualize todos os aparelhos para esta versão.

## Build 19
- Tema rosa redesenhado; som de tecla no toque (Configurações → Som do toque); animações leves e confete ao pagar.

## Build 21
- Cartões em formato de carteira, com limite total e valor a pagar no mês. Não há mais registro de compras: informe o total da fatura.

## Build 22
- Cartões em formato de carteira: só limite total e valor a pagar no mês (sem registrar compra por compra).
- Login com e-mail e senha (quando `js/config.js` está preenchido), "Continuar sem conta" e "Sair da conta".
- Configurações reorganizadas em grupos.

## Versão 23
- O número da versão aparece no fim das Configurações e no nome do ZIP.

## Versão 24
- Temas renovados (saldo com mini-gráfico e botão de ocultar valores, ações rápidas, atividade recente, rosca de categorias, menu flutuante no celular).
- PDF sem os campos de assinatura dos responsáveis.

## Versão 25
- Lista de desejos: botões **Conquistar** (juntar dinheiro) e **Já comprei**.
- Cartões em carteira de bolso: abre, levanta e vira o cartão, revela ou oculta valores; degradê conforme o tema.
