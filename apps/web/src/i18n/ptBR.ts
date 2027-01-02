import type { Messages } from "./messages";

export const ptBR: Messages = {
  languageName: "Português",
  chooseLanguage: "Idioma da interface",

  actions: {
    importJson: "Importar JSON",
    exportJson: "Exportar JSON",
    loadExample: "Ver exemplo",
    exportPdf: "Baixar PDF",
    exporting: "Gerando…",
    clearAll: "Limpar tudo",
    cancel: "Cancelar",
    replace: "Substituir",
    dismiss: "Fechar mensagem",
    menu: "Mais",
    close: "Fechar",
    showPreview: "Ver currículo",
  },

  editor: {
    title: "Editor de currículo",
    sections: "Seções do currículo",
    filled: "preenchida",
    preview: "Prévia do currículo",
    previewEmpty: "Seu currículo aparece aqui enquanto você digita.",
    saved: "Salvo neste navegador",
    sharedComputer:
      "Seu currículo fica neste navegador. Em computador compartilhado, use Limpar tudo ao terminar.",
    notSaved:
      "Não foi possível salvar neste navegador. Use Exportar JSON para não perder o que fez.",
    up: "Subir",
    down: "Descer",
    remove: "Remover",
    moveUp: (name) => `Subir: ${name}`,
    moveDown: (name) => `Descer: ${name}`,
    moved: (name, position, total) =>
      `${name} agora é o número ${position} de ${total}`,
    removeNamed: (name) => `Remover ${name}`,
  },

  replaceDialog: {
    title: "Substituir seu currículo?",
    message:
      "Isso troca tudo que você preencheu, inclusive a cópia salva neste navegador. Se quiser guardar, use Exportar JSON antes.",
  },
  clearDialog: {
    title: "Limpar tudo?",
    message:
      "Isso apaga tudo que você preencheu e a cópia salva neste navegador. Não dá para desfazer.",
  },

  importing: {
    invalidJson:
      "Não foi possível ler este arquivo. Confira se é um arquivo JSON válido.",
    notResume:
      "Este arquivo não tem um currículo. Use um arquivo feito com Exportar JSON. Nada foi alterado.",
    ignored: "Alguns campos do arquivo foram ignorados:",
    unknownField: "este campo não existe",
    wrongType: {
      text: "deveria ser texto",
      list: "deveria ser uma lista",
      object: "deveria ser um grupo de campos",
      option: "não é uma das opções",
    },
  },

  pdf: {
    resumeIsSafe: "Seu currículo continua aqui.",
    "not-configured":
      "O PDF não está configurado aqui. Use Exportar JSON para guardar uma cópia.",
    unreachable:
      "Não foi possível falar com o serviço de PDF. Confira sua conexão e tente de novo.",
    timeout: "O PDF demorou demais. Espere um pouco e tente de novo.",
    busy: "Muitos PDFs estão sendo gerados agora. Espere um minuto e tente de novo.",
    "too-large":
      "Este currículo é longo demais para o serviço de PDF. Encurte e tente de novo.",
    rejected:
      "O serviço de PDF não conseguiu criar o arquivo. Espere um pouco e tente de novo.",
  },

  personal: {
    heading: "Contato",
    help: "Preencha só o que quiser mostrar.",
    name: "Nome",
    namePlaceholder: "Ana Souza",
    title: "Cargo ou área",
    titlePlaceholder: "Desenvolvedora Full Stack",
    email: "E-mail",
    emailPlaceholder: "ana@exemplo.com",
    phone: "Telefone",
    phonePlaceholder: "(81) 90000-0000",
    location: "Cidade",
    locationPlaceholder: "Recife, PE",
    linkedin: "LinkedIn",
    linkedinPlaceholder: "linkedin.com/in/…",
    github: "GitHub",
    githubPlaceholder: "github.com/…",
    website: "Site",
    websitePlaceholder: "exemplo.com",
  },

  summary: {
    heading: "Resumo",
    help: "Três ou quatro linhas: o que você faz, o que faz de melhor e o que procura.",
    field: "Resumo profissional",
    placeholder: "Um resumo curto do seu perfil profissional…",
  },

  skills: {
    heading: "Competências",
    help: "Use as mesmas palavras da vaga. É por elas que os sistemas procuram.",
    add: "Adicionar grupo",
    item: "Grupo",
    group: "Nome do grupo",
    groupPlaceholder: "Ex.: Programação",
    items: "Competências",
    itemsHelp: "Aperte Enter ou vírgula depois de cada uma.",
    itemsPlaceholder: "Excel, Power BI, SQL",
  },

  projects: {
    heading: "Projetos",
    help: "Vale projeto de curso ou feito por conta própria.",
    add: "Adicionar projeto",
    item: "Projeto",
    title: "Título",
    titlePlaceholder: "Nome do projeto",
    stack: "Tecnologias",
    stackPlaceholder: "Node.js, React, PostgreSQL",
    bulletsPlaceholder: "Conte o que você construiu…",
    removeLink: "Remover link",
    addLink: "Adicionar link",
    link: "Link",
    linkLabel: "Nome do link",
    linkLabelPlaceholder: "Repositório",
    linkUrl: "Endereço",
    linkUrlPlaceholder: "https://github.com/…",
  },

  experience: {
    heading: "Experiência",
    help: "Comece pela mais recente. Estágio e trabalho voluntário também contam.",
    add: "Adicionar experiência",
    item: "Experiência",
    role: "Cargo",
    rolePlaceholder: "Analista de Suporte",
    company: "Empresa",
    companyPlaceholder: "Nome da empresa",
    bulletsPlaceholder: "Conte responsabilidades e conquistas…",
  },

  education: {
    heading: "Formação",
    help: "Inclua cursos em andamento, com a previsão de término.",
    add: "Adicionar formação",
    item: "Formação",
    title: "Curso",
    titlePlaceholder: "Bacharelado em Ciência da Computação",
    school: "Instituição",
    schoolPlaceholder: "Nome da instituição",
  },

  languages: {
    heading: "Idiomas",
    help: "Coloque o nível que você consegue mostrar em uma entrevista.",
    add: "Adicionar idioma",
    item: "Idioma",
    name: "Idioma",
    namePlaceholder: "Inglês",
    level: "Nível",
    levelPlaceholder: "Intermediário",
    note: "Observação",
    notePlaceholder: "Leitura e escrita técnica",
  },

  layout: {
    heading: "Títulos e ordem",
    help: "A ordem e os títulos das seções no currículo. Título vazio usa o que aparece no campo.",
    language: "Idioma do currículo",
    order: "Ordem das seções",
    titleOf: (section) => `Título de ${section}`,
  },

  common: {
    date: "Período",
    datePlaceholder: "2021 — Atual",
    bullets: "Tópicos, um por linha",
  },

  home: {
    title: "Faça seu currículo e baixe em PDF",
    subtitle:
      "Uma coluna, títulos claros e texto selecionável, para facilitar a leitura pelos sistemas de recrutamento. Grátis e sem cadastro.",
    start: "Criar currículo",
    seeExample: "Ver um exemplo",
    stepsTitle: "Como funciona",
    steps: [
      {
        action: "Preencha",
        text: "Escreva cada seção em um formulário. O que você digita fica salvo neste navegador.",
      },
      {
        action: "Confira",
        text: "A prévia mostra o currículo do jeito que ele sai no PDF.",
      },
      {
        action: "Baixe",
        text: "O arquivo sai em A4, com texto que dá para selecionar e copiar.",
      },
    ],
    factsTitle: "Antes de começar",
    facts: [
      {
        term: "O que é ATS",
        text: "É o sistema que recebe as candidaturas a uma vaga. Ele extrai o texto do PDF para que a empresa possa pesquisar e filtrar currículos.",
      },
      {
        term: "Seus dados",
        text: "Ficam no seu navegador. O serviço que cria o PDF recebe o currículo, devolve o arquivo e não guarda uma cópia.",
      },
      {
        term: "Outro computador",
        text: "Use Exportar JSON para salvar uma cópia e Importar JSON para abrir no outro computador.",
      },
      {
        term: "O que não prometemos",
        text: "O formato ajuda os sistemas a ler seu currículo, mas não garante entrevista. O conteúdo é com você.",
      },
    ],
    counters: (pdfs) => `${pdfs} PDFs já foram feitos aqui.`,
  },

  footer: {
    about: "Editor de currículos grátis e de código aberto.",
    privacyTitle: "Sua privacidade",
    privacyText:
      "Seu currículo fica no seu navegador. Sem cookies, anúncios ou cadastro.",
    privacyLink: "Privacidade e LGPD",
    sourceCode: "Código no GitHub",
    license: "Licença MIT.",
  },

  privacy: {
    title: "Privacidade",
    updated: "Atualizado em janeiro de 2027",
    intro:
      "O NítidoCV foi feito para precisar de poucos dados seus. Esta página conta quais ele usa e o que você pode fazer, como pede a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).",
    sections: [
      {
        title: "Seu currículo",
        text: "Fica salvo no seu navegador, neste aparelho. Só sai dele quando você pede o PDF: o serviço recebe o currículo, cria o arquivo, devolve e não guarda uma cópia.",
      },
      {
        title: "Contagem de visitas",
        text: "A página inicial cria um código aleatório para contar cada navegador uma vez. Ele não tem seu nome nem ligação com o currículo. O servidor apaga esse código depois de um ano. Também contamos quantos PDFs foram feitos, sem saber por quem.",
      },
      {
        title: "Dados técnicos",
        text: "Como em qualquer site, os servidores recebem o endereço IP de quem acessa. Nós o usamos para limitar quantos PDFs são feitos e quantas visitas são contadas por minuto, e não o salvamos. As empresas que hospedam o site podem manter registros próprios, inclusive fora do Brasil.",
      },
      {
        title: "O que não fazemos",
        text: "Não usamos cookies, anúncios nem ferramentas de rastreamento, e não vendemos dados.",
      },
      {
        title: "Por que a lei permite",
        text: "Usamos o currículo para fazer o que você pediu, que é criar o PDF (artigo 7º, V). Contamos visitas e usamos dados técnicos por legítimo interesse, para manter o site funcionando e evitar abuso (artigo 7º, IX).",
      },
      {
        title: "Como apagar",
        text: "Limpar tudo, no editor, apaga o currículo salvo. Para apagar também o código de visita e o idioma escolhido, limpe os dados deste site nas configurações do navegador.",
      },
      {
        title: "Seus direitos",
        text: "Você pode pedir para confirmar, ver, corrigir ou apagar seus dados, entre outros direitos do artigo 18 da LGPD. Como não pedimos nome nem cadastro, talvez não dê para saber quais registros são seus.",
      },
    ],
    contactTitle: "Contato",
    contactText: (author) =>
      `${author} é responsável pelos dados. Dúvidas e pedidos podem ser feitos no GitHub. As mensagens de lá são públicas, então não inclua dados pessoais.`,
    contactLink: "Escrever no GitHub",
  },
};
