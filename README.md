# Criador de currículos

Um template para diferentes colaboradores preencherem seus próprios dados, escolherem o visual e gerarem o currículo. Funciona no navegador, sem instalar dependências ou criar conta. A página começa sem dados pessoais predefinidos.

## Abrir e preencher

1. Abra `index.html` no navegador.
2. Em **Dados pessoais**, informe nome, data de nascimento, e-mail e WhatsApp com DDD. Se desejar outro número, clique em **Adicionar contato alternativo** e informe o telefone com DDD. O campo **Falar com** é opcional. Você pode adicionar um único contato alternativo ou removê-lo pelo botão correspondente. A **idade** é calculada automaticamente pela data de nascimento. Data e idade são opcionais e entram na prévia, no arquivo e no PDF quando preenchidas.
3. Use a seta de upload para escolher uma foto opcional. Depois do envio, os botões **Alterar foto** e **Remover foto** aparecem abaixo da foto. São aceitos JPG, PNG e WebP de até 2 MB.
4. Nas outras abas, adicione experiências, formações, cursos, competências e idiomas. No campo **Competências e habilidades**, escreva livremente seus conhecimentos e qualidades pessoais. Você pode colocar uma habilidade por linha. O texto é salvo automaticamente e aparece nos quatro modelos. Os preenchimentos anteriores são transferidos para esse campo, incluindo seus detalhes, sem repetir as antigas habilidades pessoais já presentes na lista técnica.
5. Em **Modelo e cores**, escolha o modelo e a cor. Os mesmos dados são usados em todos os visuais.

As alterações são salvas automaticamente neste navegador, inclusive foto, modelo e cor. O nome completo é obrigatório para visualizar em tamanho ampliado, baixar ou exportar. Os demais dados são opcionais. Informações não preenchidas não entram no arquivo final.

Em **Onde você mora**, selecione primeiro **Estado / UF** e depois **Cidade**. Estão disponíveis as 27 UFs e 5.571 municípios recebidos da [API de Localidades do IBGE](https://servicodados.ibge.gov.br/api/docs/localidades), em uma cópia local de 1º de dezembro de 2026. Os seletores funcionam sem conexão à internet. O bairro é opcional; não é necessário informar rua nem número. Ao trocar a UF, a cidade anterior é limpa para evitar uma combinação incorreta. Localizações antigas reconhecidas são recuperadas nos seletores; outros textos anteriores são preservados como referência até você escolher novas opções.

Todos os telefones e a localização selecionada são salvos automaticamente e aparecem nos quatro modelos e nos arquivos exportados quando preenchidos. Somente divulgue contatos de recado com autorização da pessoa responsável pelo número.

Na experiência profissional, escolha **mês e ano de início** e **mês e ano de término** nos seletores. Se ainda estiver no emprego, marque **Trabalho atualmente aqui**: a data de término fica oculta e o currículo mostra “Atual”. Cada seleção é salva automaticamente, inclusive preenchimentos parciais. Para visualizar ou exportar, complete as datas escolhidas; o término não pode ser anterior ao início. Períodos antigos escritos em texto são mantidos e aparecem como referência até você substituí-los pelos seletores.

### Salvamento automático a cada informação

Para estudantes do **ensino médio**, abra **Formação**, clique em **Adicionar formação** e escolha **Ensino médio** em **Tipo de formação**. Você preencherá apenas nome da escola, situação dos estudos, série/ano e previsão de conclusão por ano. Se já concluiu, informe o ano de conclusão; se interrompeu, pode indicar a última série cursada. A prévia e os arquivos mostram automaticamente “Ensino médio” com essas informações. Tudo é salvo automaticamente. A opção **Outra formação** continua disponível para cursos técnicos, faculdade e outras formações, e seus campos são preservados ao alternar entre as opções.

Cada alteração é guardada imediatamente, sem precisar clicar em Salvar: textos digitados ou colados, datas, opções selecionadas, experiências, formação, cursos, habilidades, idiomas, foto, modelo e cores. A atualização da prévia pode levar um instante, mas o salvamento não espera a prévia.

Ao sair de um campo, trocar de aba do navegador ou sair da página, o criador também confere o preenchimento e tenta salvar o que estiver pendente. Ao reabrir **o mesmo endereço no mesmo navegador**, o último currículo selecionado e suas informações são recuperados. Abaixo do formulário aparece a data e a hora do último salvamento confirmado.

Se o navegador bloquear o armazenamento ou ficar sem espaço, aparece um aviso de **alterações não salvas**. O criador tenta salvar novamente quando você volta à página; se ainda houver pendências ao fechar, solicita a confirmação de saída quando o navegador permite. Nesse caso, baixe uma cópia antes de fechar.

O salvamento é local: não sincroniza computadores ou navegadores e não substitui uma cópia baixada. Limpar os dados do navegador ou usar uma janela anônima pode apagar o preenchimento. Este recurso não exige conta nem envia os dados para um servidor.

## Buscar idiomas, cidade e UF

Os campos **Idioma**, **Estado / UF** e **Cidade** permitem digitar para pesquisar e selecionar. Ao digitar a primeira letra, aparecem as opções com esse início; novas letras refinam a lista. A busca ignora acentos, por exemplo `ingles`, `portugues` e `sao`. A UF também pode ser encontrada pela sigla, como `MG`.

Clique na opção desejada ou use as setas do teclado e **Enter**. **Esc** cancela a pesquisa e mantém a escolha anterior. Para limpar a seleção, apague todo o texto. Em listas grandes, mais opções aparecem conforme você rola a lista; a busca considera a base completa, não apenas os itens já visíveis. As cidades continuam limitadas à UF selecionada.

Em **Competências → Adicionar idioma**, a lista foi simplificada para 121 opções atuais em português. A seleção usa os idiomas de uso nacional registrados como oficiais ou de fato no [Unicode CLDR](https://cldr.unicode.org/index/cldr-spec/definitions), filtrados como línguas vivas na tabela [ISO 639-3](https://iso639-3.sil.org/code_tables/download_tables). Libras e Espanhol (México) também estão disponíveis. Línguas antigas, extintas e a lista extensa de variedades específicas deixaram de ser oferecidas. A seleção foi consultada em 1º de dezembro de 2026 e não pretende listar todas as línguas de cada país.

As bases estão incluídas no projeto e as pesquisas não dependem de conexão com a internet. As opções selecionadas continuam sendo salvas automaticamente e aparecem na prévia e nos arquivos exportados. Idiomas preenchidos antes desta atualização são preservados.

Em cada idioma, você também pode preencher **Onde cursou** (escola, instituição ou plataforma) e selecionar o **Ano do curso**. Esses campos são opcionais, inclusive para quem é nativo ou aprendeu por conta própria. Quando informados, aparecem abaixo do idioma e do nível na prévia e no arquivo/PDF. As informações são salvas automaticamente e recuperadas ao reabrir o currículo.

Os idiomas mais conhecidos aparecem primeiro, com nomes como **Português**, **Inglês**, **Espanhol**, **Francês**, **Alemão** e **Libras**. A busca por **mexicano** encontra **Espanhol (México)**; não é apresentado como um idioma independente. Os arquivos de licença e de origem estão em `assets/data/`. Idiomas já salvos continuam no currículo, mesmo quando não fazem parte da nova lista de sugestões.

## Modelos e cores

- **Clássico:** retrato circular, coluna lateral colorida e nome à direita, inspirado no modelo escolhido.
- **Essencial:** composição clara, divisórias discretas e nome em fonte serifada.
- **Horizonte:** apresentação e competências em uma coluna lateral contínua.
- **Contemporâneo:** cartões e formas suaves.

Há seis cores sugeridas e um seletor de cor personalizada. Mudar o visual não apaga o preenchimento.

## Visualizar, baixar e exportar

- **Visualizar** abre uma visualização ampliada do currículo atual, ajustado para uma única folha A4. A prévia usa as mesmas medidas e a mesma tipografia da impressão.
- **Baixar currículo** gera um único arquivo HTML com os textos, a foto, o modelo e as cores atuais, já ajustado para uma folha A4. O arquivo funciona sozinho, sem depender da pasta do projeto, e não inclui o formulário de edição.
- **Exportar PDF** ajusta todo o conteúdo para uma única página, sem remover informações, e abre a impressão do navegador. Escolha **Salvar como PDF**, papel **A4**, orientação **retrato**, escala **100%**, margens **Padrão** e ative **Gráficos de fundo** para preservar as cores. Quanto mais conteúdo, menor será o tamanho dos textos na folha. Os modelos removem as margens automáticas da folha para evitar a data, a hora, o endereço e a paginação do navegador. Se você alterar manualmente as margens de impressão, mantenha **Cabeçalhos e rodapés** desativado.

O PDF é gerado a partir dos dados atuais a cada exportação. Um PDF que já tenha sido salvo no computador permanece como estava; para compartilhar novas alterações, exporte novamente. Não há envio automático a um serviço externo ou impressão automática em papel.

## Mais de um currículo

Use **Novo currículo** para começar outro preenchimento. O currículo anterior continua salvo e pode ser aberto pelo seletor no topo da página. Isso permite usar o mesmo criador para diferentes colaboradores no mesmo navegador.

Para gerenciar os preenchimentos, clique em **Meus currículos**, no topo. A lista mostra os currículos salvos e indica o que está em edição. Use **Abrir** para continuar preenchendo ou **Excluir** para remover um currículo. Confira o nome e confirme em **Excluir currículo**; **Cancelar** mantém tudo como está. A exclusão não pode ser desfeita e não apaga arquivos HTML ou PDFs já baixados.

Ao excluir o currículo em edição, outro salvo é aberto automaticamente. Se excluir o último, a lista fica vazia e o formulário fica pronto para um novo preenchimento. Os currículos excluídos não reaparecem ao recarregar a página; um novo preenchimento volta à lista assim que você o edita. Se o navegador não conseguir salvar a exclusão, o currículo é mantido e a página mostra um aviso.

Os dados ficam no armazenamento deste navegador e deste endereço de arquivo. Trocar de computador, de navegador, mover a pasta ou limpar os dados do navegador pode impedir a recuperação. Guarde os arquivos baixados. Se o armazenamento não estiver disponível ou ficar cheio, a página avisa; você ainda pode baixar e exportar os dados que estão na tela.

O projeto não cria contas nem separa usuários por senha. Pessoas que usam o mesmo perfil de navegador conseguem acessar os currículos guardados nele. Em navegadores ou computadores diferentes, cada preenchimento é independente. Para compartilhar um currículo pronto, envie apenas o HTML baixado ou o PDF.

Se houver um currículo salvo pelo editor anterior no mesmo navegador e no mesmo endereço do `index.html`, o criador tenta recuperar seus textos e sua foto automaticamente. O armazenamento anterior é preservado.

## Arquivos

```text
index.html                       → formulário e interface do criador
assets/css/criador.css            → aparência da interface
assets/js/criador.js              → preenchimento, salvamento, prévia e exportação
assets/js/modelos.js              → dados e geração dos quatro modelos
assets/js/localidades-br.js       → UFs e municípios do IBGE, disponíveis sem internet
assets/js/idiomas.js              → seleção de idiomas atuais em português
assets/js/seletor-busca.js        → pesquisa por digitação nos seletores de idioma, cidade e UF
assets/data/NOTICE-idiomas.txt    → fontes e licença dos nomes de idiomas
assets/js/estilos-exportacao.js   → estilos completos para prévias e arquivos
assets/css/style.css             → modelo Clássico
propostas/base.css               → base dos outros modelos
propostas/*/style.css            → estilos Essencial, Horizonte e Contemporâneo
scripts/preparar-exportacao.mjs  → atualização dos estilos para exportação
```

As páginas antigas em `propostas/` e o editor anterior permanecem como referências locais. O fluxo atual de criação e escolha dos quatro modelos está em `index.html`. Não é necessário editar o código para preencher um currículo.

Ao alterar os estilos dos modelos, execute `node scripts/preparar-exportacao.mjs` para atualizar os estilos usados nas prévias e nos arquivos baixados. Para o uso normal do criador, não é necessário executar comandos.

O `.env` não é lido pelo criador e não altera os campos do currículo. Ele deve continuar fora de qualquer compartilhamento ou publicação. Nunca compartilhe a pasta inteira sem revisão: os arquivos antigos podem conter preenchimentos anteriores.
