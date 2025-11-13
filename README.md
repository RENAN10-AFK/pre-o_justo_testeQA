Préço Justo — Desafio Técnico (Frontend Angular)

Este projeto foi desenvolvido como parte do processo seletivo para a vaga de Desenvolvedor Frontend Angular na empresa Preço Justo.

A aplicação consome a API pública JSONPlaceholder e implementa um CRUD completo de Posts e Comentários, além de paginação, ordenação, busca, cache in-memory, modais reutilizáveis e boas práticas de arquitetura.

Tecnologias Utilizadas

Angular 18+ (Standalone Components)

TypeScript

RxJS

TailwindCSS

JSONPlaceholder API

HttpClient + Interceptors

Lazy Loading / Feature Modules

Signals Ready (estrutura preparada)

Comportamentos otimizados com BehaviorSubject

Como executar o projeto
Instalar dependências
npm install

Rodar o servidor de desenvolvimento
ng serve


Acesse em:
http://localhost:4200

Funcionalidades Atendidas
Posts

Exibir lista de posts em tabela

Paginação

Ordenação (ID, Título, Conteúdo)

Busca por texto (título ou body)

Criar Post (com modal)

Editar Post (com modal)

Excluir Post (com modal de confirmação)

Atualizações otimistas com rollback em caso de erro

Cache in-memory sincronizado usando BehaviorSubject

Tratamento de erros amigável

Loading com componente Spinner

Comentários

Exibir comentários do Post na rota /posts/:id

Adicionar comentário

Editar comentário

Excluir comentário

Atualização otimista

Cache local para evitar requisições desnecessárias

Tela de detalhes com loading e mensagens de erro

Arquitetura

Padrão core/ para serviços, interceptors, models

Padrão shared/ para componentes reutilizáveis

Padrão features/ para telas da aplicação

Componentes Standalone (sem NgModule)

Roteamento configurado com lazy loading

Interceptor para Base URL + logging de erros

Tratamento global de erros

Zone.js com eventCoalescing habilitado (performance)

UI / UX

TailwindCSS para layout e responsividade

Modal customizado reutilizável (PostModal)

ConfirmDialog reutilizável

Spinner simples e elegante

Acessibilidade básica (focus, roles, aria-labels)

Estrutura de Pastas
src/
 ├── app/
 │   ├── core/
 │   │    ├── models/
 │   │    ├── services/
 │   │    └── interceptors/
 │   │
 │   ├── shared/
 │   │    └── components/
 │   │         ├── post-modal/
 │   │         ├── confirm-dialog/
 │   │         └── spinner/
 │   │
 │   └── features/
 │        └── posts/
 │             ├── posts-list/
 │             └── post-detail/
 │
 ├── assets/
 └── styles.css

Como testar

Executar ng serve

Acessar a listagem de posts

Testar:

Criar novo post

Editar post

Excluir post

Paginar, ordenar, buscar

Entrar na rota de detalhes:

/posts/:id

Testar:

Adicionar comentário

Editar comentário

Excluir comentário

Deploy

Caso deseje, você pode realizar deploy gratuito em:

Vercel

Netlify

Firebase Hosting

GitHub Pages

(Angular 18 funciona perfeitamente em todas)