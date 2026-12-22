## [1.6.1](https://github.com/sidartaveloso/storytype/compare/release-v1.6.0...release-v1.6.1) (2026-12-22)


### Bug Fixes

* **components:** o leitor dos casos de uso responde à largura da coluna e mostra a prioridade e o elenco (task-047) ([fd397d4](https://github.com/sidartaveloso/storytype/commit/fd397d4f918de3e28f3f939966d28e797843b0c4))

# [1.6.0](https://github.com/sidartaveloso/storytype/compare/release-v1.5.0...release-v1.6.0) (2026-12-22)


### Features

* **components:** a visão dos casos de uso como leitor, com guia lateral, mapa do elenco, tecnologias, tasks e o documento das histórias (task-046) ([1dd5a99](https://github.com/sidartaveloso/storytype/commit/1dd5a99402e74ce178678266de42985974918763))

# [1.5.0](https://github.com/sidartaveloso/storytype/compare/release-v1.4.0...release-v1.5.0) (2026-12-22)


### Features

* **components:** ramos por superfície na visão dos casos de uso (task-045) ([4e32a60](https://github.com/sidartaveloso/storytype/commit/4e32a60760241930f3a6383b49d507703c81e4b6))

# [1.4.0](https://github.com/sidartaveloso/storytype/compare/release-v1.3.1...release-v1.4.0) (2026-12-15)


### Features

* **components:** GuidedTour, tour guiado que acende uma área por vez, com o roteiro dado pelo app e a conferência dos alvos (task-044) ([fe3d6d8](https://github.com/sidartaveloso/storytype/commit/fe3d6d879a9a626dddb93386926ba69e397fdd55))

## [1.3.1](https://github.com/sidartaveloso/storytype/compare/release-v1.3.0...release-v1.3.1) (2026-12-14)


### Bug Fixes

* **cli:** o bin e o repositório dos pacotes na forma que o npm publica, sem aviso de correção no release (task-043) ([034062d](https://github.com/sidartaveloso/storytype/commit/034062d99bfedc650ecceffe013015df4438639d))

# [1.3.0](https://github.com/sidartaveloso/storytype/compare/release-v1.2.0...release-v1.3.0) (2026-12-14)


### Features

* **components:** o editor de texto com tags copia com ou sem marcadores e mostra ou esconde as marcas (task-039) ([a9aa515](https://github.com/sidartaveloso/storytype/commit/a9aa515fbeca7057b063831f596b504bbc597c14))
* **components:** selecionar tudo por etapas no editor de texto com tags, a tag, o bloco e depois o texto (task-040) ([7cfef82](https://github.com/sidartaveloso/storytype/commit/7cfef8262a97d368b304e512581b9dfc3e909019))
* **docs:** a galeria de componentes sai pelo CI junto com o site, com README e site novos (task-041) ([613883b](https://github.com/sidartaveloso/storytype/commit/613883b7ef2786255516a22fcc87be597a9030ff))
* **intent-editor:** editor por intenção em pacote separado, @storytype/intent-editor, sobre o editor base e o @prisma-intent/writing (task-038) ([5cffd82](https://github.com/sidartaveloso/storytype/commit/5cffd82e1cfdc1c773e9d6d445579ceebf99dba9))

# [1.2.0](https://github.com/sidartaveloso/storytype/compare/release-v1.1.0...release-v1.2.0) (2026-12-14)


### Features

* **components:** a calha do editor vem ao rolar, empurrando o texto, no celular (task-036) ([bc6a5e8](https://github.com/sidartaveloso/storytype/commit/bc6a5e87a73426d956e60286ef4e421c50a9be67))
* **components:** editor base de texto com tags, com folha, caixa de tag e calha (task-036) ([b5e125d](https://github.com/sidartaveloso/storytype/commit/b5e125de40f72026c0276f0699f19d16616add6c))
* **components:** evidências da visão dos casos de uso no visualizador de imagem (task-034) ([80635e3](https://github.com/sidartaveloso/storytype/commit/80635e3139aa9edd253b1f6e96f408618f6df9dc))
* **components:** o visualizador de imagem pode desligar as variações; as evidências abrem sem elas (task-034) ([86152f3](https://github.com/sidartaveloso/storytype/commit/86152f327d4fefbe36c04eb9b4c3c99d7452b146))

# [1.1.0](https://github.com/sidartaveloso/storytype/compare/release-v1.0.0...release-v1.1.0) (2026-12-14)


### Features

* **components:** átomo de imagem com ponto focal e visualizador com zoom, variações e edição (task-034) ([7be34bb](https://github.com/sidartaveloso/storytype/commit/7be34bb41280cefd17f9b7af4c8ddd89b9fbb7fd))
* **components:** elenco de filósofos no exemplo da visão dos casos de uso (task-031) ([b4c8b1d](https://github.com/sidartaveloso/storytype/commit/b4c8b1d80fee7cbd3202df0a660901614090e5af))
* **components:** visão dos casos de uso em componentes Vue (task-031) ([81cf6bd](https://github.com/sidartaveloso/storytype/commit/81cf6bd15f6ddbf5362d1545640dea7e276d0a60))

# 1.0.0 (2026-12-13)


### Bug Fixes

* adiciona moduleResolution e tsconfig para eslint-plugin ([9ddc2fa](https://github.com/sidartaveloso/storytype/commit/9ddc2fa61c6c9a583539d2ecc7b5aba74fb04654))
* **analyzer:** não contar arquivos auxiliares (.types, .mock, index) como componentes ([eff9a9f](https://github.com/sidartaveloso/storytype/commit/eff9a9fed2f34d7b24ae5e0750dc5d8259fb8f03))
* **ci:** deploy do site le as versoes do .tool-versions ([ba6c667](https://github.com/sidartaveloso/storytype/commit/ba6c6676e590bb7bcaa042ec8d5a742b9eae37c0))
* **ci:** use pnpm exec instead of npx for semantic-release ([16c878e](https://github.com/sidartaveloso/storytype/commit/16c878eb90ae2c2b3b21256a06c9270ddc072ef4))
* **cli:** corrige validação de nomenclatura com falsos positivos ([4610486](https://github.com/sidartaveloso/storytype/commit/4610486aa11e490dae87088effb455b2632ac9ed))
* **cli:** detectar TypeScript em arquivos .vue com lang="ts" ([3031847](https://github.com/sidartaveloso/storytype/commit/3031847706c39d4929adcb8e97233842f6bb81d6))
* **cli:** index.ts não deve ser reportado como nome incorreto ([5a87294](https://github.com/sidartaveloso/storytype/commit/5a8729439bb130604ade58f4bc96c5bff6423cac))
* **cli:** na pasta do componente, so renomeia os arquivos dele ([7f34306](https://github.com/sidartaveloso/storytype/commit/7f34306fc44ec4a4488ac3f500d131b5cd43df8b))
* **cli:** rebuild and publish @storytype/cli@0.2.5 with analyzer fix ([a6a7cd9](https://github.com/sidartaveloso/storytype/commit/a6a7cd9b1572ceaa85d4d3324f0579e1e37121fc))
* **cli:** so trata como componente o que a arvore de UI confirma ([1513315](https://github.com/sidartaveloso/storytype/commit/151331538489d835856396fadfa15a4a9345ac67))
* **cli:** unifica deteccao de componentes e preserva historico do Git ([226f0d1](https://github.com/sidartaveloso/storytype/commit/226f0d15611a06f432ffa71ef919f707b3139f93))
* **components:** a rolagem dá o foco a todo item do leitor (task-027) ([5d7831f](https://github.com/sidartaveloso/storytype/commit/5d7831fdc7facc098268902350749dca273eca61))
* **components:** AlarmAudio so vibra depois de um gesto real (task-018) ([d0363c8](https://github.com/sidartaveloso/storytype/commit/d0363c879bf89a0dacef4304511dd63ee6a4d081))
* **components:** aria-pressed do Button pelo booleano (task-019) ([0d173d0](https://github.com/sidartaveloso/storytype/commit/0d173d0d423f3089368c0ea4005edc67c52f9600))
* **components:** contadores do painel de bandeja nao encolhem nem quebram linha (task-018) ([52aeeca](https://github.com/sidartaveloso/storytype/commit/52aeeca90d1a7be8cde7290068aaae0cd5633f7c))
* **components:** contraste do CardAction e o portao passa a valer para ele ([00434a8](https://github.com/sidartaveloso/storytype/commit/00434a850e87589f1e6b007311f8df07fcaab175)), closes [#757575](https://github.com/sidartaveloso/storytype/issues/757575) [#616161](https://github.com/sidartaveloso/storytype/issues/616161) [#26a69a](https://github.com/sidartaveloso/storytype/issues/26a69a) [#00796b](https://github.com/sidartaveloso/storytype/issues/00796b) [#616161](https://github.com/sidartaveloso/storytype/issues/616161) [#f5f5f5](https://github.com/sidartaveloso/storytype/issues/f5f5f5) [#2c3f91](https://github.com/sidartaveloso/storytype/issues/2c3f91) [#616161](https://github.com/sidartaveloso/storytype/issues/616161) [#00695c](https://github.com/sidartaveloso/storytype/issues/00695c) [#424242](https://github.com/sidartaveloso/storytype/issues/424242)
* **components:** cores do painel de bandeja valem de qualquer ancestral (task-018) ([7ecb265](https://github.com/sidartaveloso/storytype/commit/7ecb265048630d463ad4c675ce0ef70fc85fae6e))
* **components:** estilos BEM aninhados passam a ser aplicados ([5bba204](https://github.com/sidartaveloso/storytype/commit/5bba2044ae7f06cccb1799fc400c01378da4cba7))
* **components:** importa o CSS compilado do Quasar, nao o sass fonte ([d11db26](https://github.com/sidartaveloso/storytype/commit/d11db26fda9bd74ad1da7ca4d2da9cbc210d8dfd))
* **components:** ink-2 acompanha a marca e a diferença dos estilos é pura (task-026) ([01afc20](https://github.com/sidartaveloso/storytype/commit/01afc20e44124951e20e3c26af2281ee511f661d))
* **components:** mock do RadioList nao importa mais o vitest ([288a10e](https://github.com/sidartaveloso/storytype/commit/288a10e20db4e6d5b380d1e8b95dde53724b1d84)), closes [storybookjs/storybook#31400](https://github.com/storybookjs/storybook/issues/31400) [#31822](https://github.com/sidartaveloso/storytype/issues/31822)
* **components:** o corpo do guia que rola recebe o foco (task-027) ([2169850](https://github.com/sidartaveloso/storytype/commit/2169850ac595586e191e1ce9a71f272763132450))
* **components:** o livro de uma página só não cobre o que está ao lado dele (task-025) ([4f361ba](https://github.com/sidartaveloso/storytype/commit/4f361ba5288ea333c3bbfb0e2c34c7720aba2c7d))
* **components:** o que a revisão da task-026 achou ([30980e0](https://github.com/sidartaveloso/storytype/commit/30980e071c9023a7104b115d5dd951cb98711aef))
* **components:** remove o pre-bundle de React do run de stories ([923133e](https://github.com/sidartaveloso/storytype/commit/923133ec73be2244022d439f1a6a9ec2d1dbfaa6)), closes [storybookjs/storybook#33091](https://github.com/storybookjs/storybook/issues/33091) [#33789](https://github.com/sidartaveloso/storytype/issues/33789) [#34783](https://github.com/sidartaveloso/storytype/issues/34783) [#34304](https://github.com/sidartaveloso/storytype/issues/34304)
* **deps:** atualiza o lockfile para o @storytype/cli@0.3.0 do release ([41d35e7](https://github.com/sidartaveloso/storytype/commit/41d35e7ba406d56d9b635a59341639282c6f7fda))
* **deps:** close the audit — overrides for transitive advisories, and old targets pinned to their major ([80fd0b2](https://github.com/sidartaveloso/storytype/commit/80fd0b25f7a92ab7773f0e05319bff0618cd86df))
* **docs:** patch vitepress for Rolldown compat e melhora tasks 006/007 ([7d6b4aa](https://github.com/sidartaveloso/storytype/commit/7d6b4aa7df581c382bb132e5e90735f8139cdcba))
* **normalize:** corrigir comportamento do comando para preservar nomes de diretórios e evitar renomeações indesejadas ([1bd2a64](https://github.com/sidartaveloso/storytype/commit/1bd2a64a53f1c317b86fe11030c3834c40cf6df0))
* **normalize:** preserve directory names, support monorepo structures ([b7bcefe](https://github.com/sidartaveloso/storytype/commit/b7bcefe9f24d5ed45ff2ea8358c115cebd4a160e)), closes [#004](https://github.com/sidartaveloso/storytype/issues/004)
* **release:** lockfile deixa de ficar atras do alias a cada versao ([efbd2a4](https://github.com/sidartaveloso/storytype/commit/efbd2a41d6d1b06a541b14a1f7e325a16c255af1)), closes [pnpm/pnpm#11513](https://github.com/pnpm/pnpm/issues/11513)
* remove duplicate content causing VitePress build error ([2f19715](https://github.com/sidartaveloso/storytype/commit/2f19715c82ce16b88c24e52dc8eb7caa7e49e876))
* **sounds:** retoma o áudio suspenso a cada toque (task-022) ([ca575b7](https://github.com/sidartaveloso/storytype/commit/ca575b75e41c586c8b3d0434af084ed384e913ee))
* translate Portuguese examples to English in en/guide/quick-start.md ([4a61e00](https://github.com/sidartaveloso/storytype/commit/4a61e0062bdd24b5ef13ba7366dd6a3ec46fa6d9))
* **tsconfig:** altera a resolução de módulo para 'bundler' ([e82cd9b](https://github.com/sidartaveloso/storytype/commit/e82cd9b18c4658eca4e5f9630717e080b310dfb0))
* **turbo.json:** atualizar schema e ajustar entradas/saídas de tarefas de teste ([842eaed](https://github.com/sidartaveloso/storytype/commit/842eaedac673cedd623e7ec9d4bc07be30c34a37))


### Features

* add GitHub Pages deployment and improve docs ([ef78cf9](https://github.com/sidartaveloso/storytype/commit/ef78cf9e2552ed2856388d5565c61ee862398663))
* adicionar configuração do pnpm e turbo para gerenciamento de pacotes e tarefas ([ab4b286](https://github.com/sidartaveloso/storytype/commit/ab4b286dbd74a741cfadfd5182aa05aad209a03a))
* adicionar documentação para CLI do Storytype, incluindo comandos de geração, análise e normalização de componentes ([9703118](https://github.com/sidartaveloso/storytype/commit/970311872f79d70261049f50046992d124268668))
* adicionar ferramenta de análise de projetos e comandos no CLI ([e3c4fef](https://github.com/sidartaveloso/storytype/commit/e3c4fef9da9e99258eb0774e81519e599ed597c9))
* adicionar guia visual para o padrão storytype ([a86752d](https://github.com/sidartaveloso/storytype/commit/a86752d1b3e2ae7b0930c0154a7337282bb98c3a))
* adicionar suporte a análise detalhada de projetos e exibição de problemas por arquivo ([01b1368](https://github.com/sidartaveloso/storytype/commit/01b13686e709cb7043f3b7407f25d251c2565f59))
* adicionar suporte a monorepo nos comandos analyze e normalize ([8b2bd53](https://github.com/sidartaveloso/storytype/commit/8b2bd531e6514e9087bb74bf5bf4d5c328efcc97))
* **cli:** autocomplete de shell derivado do proprio commander ([16c018e](https://github.com/sidartaveloso/storytype/commit/16c018eab71af6e4bea5ee563f389df759a7e2b7))
* **cli:** reconhece nivel Atomic nos dois idiomas e gera no lugar certo ([33e2164](https://github.com/sidartaveloso/storytype/commit/33e21645c57c5378979eb75724f4854926e581e7)), closes [#if](https://github.com/sidartaveloso/storytype/issues/if)
* **cli:** unifica deteccao em um modulo e promove componente sem pasta ([42dcd33](https://github.com/sidartaveloso/storytype/commit/42dcd33288c68549de3a6de944d30399af0fc34f))
* **components:** Add components ([0c6949a](https://github.com/sidartaveloso/storytype/commit/0c6949a7394e17e2d0851fbceaef14a5c83a93b4))
* **components:** crédito do earshot na story do catálogo de sons (task-022) ([be14e17](https://github.com/sidartaveloso/storytype/commit/be14e1798d20e7f83272af2ba827ddc436c83a14))
* **components:** exporta botão, ícone, controles e livro (task-019) ([6d61d26](https://github.com/sidartaveloso/storytype/commit/6d61d26e2d3055d39784452c27449d9227c07f23))
* **components:** FlipBook com a lombada em cima (task-020) ([c2569fa](https://github.com/sidartaveloso/storytype/commit/c2569fa3ba553fbf0d1f80b1dd5f903e16ac8911))
* **components:** FlipBook e utils/page-flip (task-019) ([4e19d25](https://github.com/sidartaveloso/storytype/commit/4e19d253e9d0af38b37b9360e4215e1e8355b438))
* **components:** Icon e Button (task-019) ([86d5ce7](https://github.com/sidartaveloso/storytype/commit/86d5ce75ad5634bdb790faa467ae3cbc6c0e666c))
* **components:** leitor de conteúdo com formatos de exibição (task-027) ([0fec63f](https://github.com/sidartaveloso/storytype/commit/0fec63f7763c50a081206fe2648398b241f8ccde))
* **components:** modo de impressão, CSS de fragmento e a folha montada (task-026) ([df7a751](https://github.com/sidartaveloso/storytype/commit/df7a751506dd065d12a6a4ad9281b1fe1bb24a02))
* **components:** no FlipBook, as folhas passam uma a uma até a página distante (task-019) ([9fb5764](https://github.com/sidartaveloso/storytype/commit/9fb57648e56eff27cfecaff7b49f9e87c7ba5b72))
* **components:** painel de bandeja no @storytype/components (task-018) ([2ecd049](https://github.com/sidartaveloso/storytype/commit/2ecd049b09d53515d32e83ef1eec0bb66a5865ff))
* **components:** PlaybackControls (task-019) ([0b79591](https://github.com/sidartaveloso/storytype/commit/0b79591acd9c2b70bd5f4f84d98560cd1e0c53c6))
* **components:** portao de a11y no caminho suportado, dentro do pnpm test ([7b0ad16](https://github.com/sidartaveloso/storytype/commit/7b0ad160fe7e35ff8fac14af698cc69ddfd16bca))
* **components:** print geometry utils and PrintSheet template (task-011) ([1e9d069](https://github.com/sidartaveloso/storytype/commit/1e9d0692ceae840ae4e779249064cb5073f57b69))
* **components:** publicações de exemplo e usos reais nas stories do FlipBook (task-021) ([ee866d4](https://github.com/sidartaveloso/storytype/commit/ee866d4bad888dc7d9893dce2deb1be093396d6c))
* **components:** simuladores de produtos de fora, com o celular, o autenticador, o SMS e o e-mail (task-033) ([f360dc6](https://github.com/sidartaveloso/storytype/commit/f360dc6f32e3249209b2f50bf4b5e3443dcd9af9))
* **components:** SoundMap, o mapa dos sons de uma interface (task-022) ([602e5bd](https://github.com/sidartaveloso/storytype/commit/602e5bd9dd39c046297a48e3c3be118b33f388dc))
* **components:** SoundToggle, o botão de som (task-022) ([a0932eb](https://github.com/sidartaveloso/storytype/commit/a0932eb1391c802c989282ed1a8274950c346338))
* **components:** story do catálogo de sons no SoundToggle (task-022) ([3570fef](https://github.com/sidartaveloso/storytype/commit/3570fefd66ead77f9648302a41dfef8281455f9b))
* **components:** story Responsive nas três larguras do padrão (task-021) ([0d3686c](https://github.com/sidartaveloso/storytype/commit/0d3686c7b5621b009677ecd16d1d71ed8fb9c3a4))
* implement generate and normalize commands with Handlebars templates ([7361704](https://github.com/sidartaveloso/storytype/commit/7361704d461de7e1f641f5dc88f22fe5e6962950))
* replace ESLint with Biome, remove eslint-plugin package ([d641503](https://github.com/sidartaveloso/storytype/commit/d6415034ef121bd5c9ae0ccc89ccde004f53002a))
* **sounds-earshot:** o catálogo do earshot, todos os sons num nível só (task-022) ([9b0b457](https://github.com/sidartaveloso/storytype/commit/9b0b4571a785eb4cd704341e543c516ce61db113))
* **sounds:** catálogo de sons genéricos no @storytype/sounds (task-022) ([c51f4cd](https://github.com/sidartaveloso/storytype/commit/c51f4cd139f726d837db7b41efbab8460dd1c478))
* **sounds:** crédito a Leon Lin nos recortes do earshot (task-022) ([5653efc](https://github.com/sidartaveloso/storytype/commit/5653efc60270d387ab8e2e427d9189f3bfcac599))
* **sounds:** o pacote @storytype/sounds, sons como código-fonte (task-022) ([2daaa73](https://github.com/sidartaveloso/storytype/commit/2daaa73a9968c6160026765720bf5be886a6e90e))
* **storybook:** a área Sounds com o catálogo do earshot (task-022) ([fcdac3e](https://github.com/sidartaveloso/storytype/commit/fcdac3eaaefa0612b39786800de3df39755bb672))
* **storybook:** a área Sounds, com o catálogo e o crédito do earshot (task-022) ([aca28b9](https://github.com/sidartaveloso/storytype/commit/aca28b9fbd50a3d89226011b8557e86739aab160))
* **storybook:** a página earshot com os 922 sons da 1.0.0 (task-022) ([bc29768](https://github.com/sidartaveloso/storytype/commit/bc29768019cc6fc309b0a28ba4af719ab82c8028))
* **storybook:** a página Sounds como um SoundMap do catálogo (task-022) ([97286ef](https://github.com/sidartaveloso/storytype/commit/97286ef91b50c20a46db4dc00392cb7b104990f5))
* **storybook:** introdução com a vitrine dos componentes (task-021) ([0b01e00](https://github.com/sidartaveloso/storytype/commit/0b01e003fcf550e8b3c07be91077f38a5ae13892))
* **storybook:** o FlipBook em destaque na introdução (task-021) ([37de4ee](https://github.com/sidartaveloso/storytype/commit/37de4ee9ccff13768ce52a82071f74cb81790060))

# [0.7.0](https://github.com/sidartaveloso/storytype/compare/release-v0.6.1...release-v0.7.0) (2026-12-02)


### Bug Fixes

* **components:** ink-2 acompanha a marca e a diferença dos estilos é pura (task-026) ([3c08881](https://github.com/sidartaveloso/storytype/commit/3c08881af4aae88a2e808e744cd85aa6575ec24a))
* **components:** o que a revisão da task-026 achou ([9d9c116](https://github.com/sidartaveloso/storytype/commit/9d9c1169367327ccd21daf856dd4df630df61d5e))


### Features

* **components:** modo de impressão, CSS de fragmento e a folha montada (task-026) ([291a8fe](https://github.com/sidartaveloso/storytype/commit/291a8fe63dbfca73c242b731e7062cc8bbc04b73))

## [0.6.1](https://github.com/sidartaveloso/storytype/compare/release-v0.6.0...release-v0.6.1) (2026-12-01)


### Bug Fixes

* **components:** o livro de uma página só não cobre o que está ao lado dele (task-025) ([3936356](https://github.com/sidartaveloso/storytype/commit/3936356ed44726a37acfece06ac2809474a12b4e))

# [0.6.0](https://github.com/sidartaveloso/storytype/compare/release-v0.5.0...release-v0.6.0) (2026-12-01)


### Bug Fixes

* **components:** aria-pressed do Button pelo booleano (task-019) ([1512fe3](https://github.com/sidartaveloso/storytype/commit/1512fe3a19f1c8b5bff6a27ec1c5560667e46f41))
* **components:** contadores do painel de bandeja nao encolhem nem quebram linha (task-018) ([61b9d85](https://github.com/sidartaveloso/storytype/commit/61b9d85a1d918e0e5001e5adbb48c6692af2b342))
* **components:** cores do painel de bandeja valem de qualquer ancestral (task-018) ([60b96e5](https://github.com/sidartaveloso/storytype/commit/60b96e52a2bf2b09830c44f73182e9e2d4d1567a))
* **sounds:** retoma o áudio suspenso a cada toque (task-022) ([946bcd0](https://github.com/sidartaveloso/storytype/commit/946bcd005502389ce56177bc8f2b023a601dec68))


### Features

* **components:** crédito do earshot na story do catálogo de sons (task-022) ([7cfed3a](https://github.com/sidartaveloso/storytype/commit/7cfed3a57d4e7208a6009d6294a20d1328b5d60a))
* **components:** exporta botão, ícone, controles e livro (task-019) ([5113f12](https://github.com/sidartaveloso/storytype/commit/5113f129f12560d8a024d50212aa9d45da4a295b))
* **components:** FlipBook com a lombada em cima (task-020) ([38dd8fe](https://github.com/sidartaveloso/storytype/commit/38dd8fe790c83ec0de0f34eb906ff89ceb1c8cb5))
* **components:** FlipBook e utils/page-flip (task-019) ([d2bd43e](https://github.com/sidartaveloso/storytype/commit/d2bd43e77e96e3645a5ce008970fff0792bbd720))
* **components:** Icon e Button (task-019) ([1b575f2](https://github.com/sidartaveloso/storytype/commit/1b575f2d375e118df188ba45d58636114f5bb4eb))
* **components:** no FlipBook, as folhas passam uma a uma até a página distante (task-019) ([8bdcf7d](https://github.com/sidartaveloso/storytype/commit/8bdcf7db436ccf9c304f16cbb6484c469cad0001))
* **components:** PlaybackControls (task-019) ([d8f8e26](https://github.com/sidartaveloso/storytype/commit/d8f8e26055ce355c9a244c81313daa63fe5ead04))
* **components:** publicações de exemplo e usos reais nas stories do FlipBook (task-021) ([fbc3c72](https://github.com/sidartaveloso/storytype/commit/fbc3c7208b3b7330e0397acc06c7a82229c7a334))
* **components:** SoundMap, o mapa dos sons de uma interface (task-022) ([02cade0](https://github.com/sidartaveloso/storytype/commit/02cade0718ea458ebb6b3237cc647a06aa46065e))
* **components:** SoundToggle, o botão de som (task-022) ([7804cb0](https://github.com/sidartaveloso/storytype/commit/7804cb09a8c913716ecaf9ea5170805a4c0874fc))
* **components:** story do catálogo de sons no SoundToggle (task-022) ([e6c73f9](https://github.com/sidartaveloso/storytype/commit/e6c73f9b083bb627d28238ac3228e208f19d41fb))
* **components:** story Responsive nas três larguras do padrão (task-021) ([6b79816](https://github.com/sidartaveloso/storytype/commit/6b7981648df046f43f2a4da000e193bc05bc3946))
* **sounds-earshot:** o catálogo do earshot, todos os sons num nível só (task-022) ([be8ef8c](https://github.com/sidartaveloso/storytype/commit/be8ef8c186aa3d8616e782ba518f52cf5ab09a66))
* **sounds:** catálogo de sons genéricos no @storytype/sounds (task-022) ([2d47a01](https://github.com/sidartaveloso/storytype/commit/2d47a0126b5783bf1996069e5adefe4b45d1b407))
* **sounds:** crédito a Leon Lin nos recortes do earshot (task-022) ([ba1be48](https://github.com/sidartaveloso/storytype/commit/ba1be48e948a60d15a9a1538d07280fe386cfd13))
* **sounds:** o pacote @storytype/sounds, sons como código-fonte (task-022) ([27a537d](https://github.com/sidartaveloso/storytype/commit/27a537deed20b1a23973c69b57b0e349f437a101))
* **storybook:** a área Sounds com o catálogo do earshot (task-022) ([02d12ac](https://github.com/sidartaveloso/storytype/commit/02d12acdaec4233c32053b5afcbaa8bab988d1b1))
* **storybook:** a área Sounds, com o catálogo e o crédito do earshot (task-022) ([68111b3](https://github.com/sidartaveloso/storytype/commit/68111b3154babfaa0292e3ef600491c4fa5aa0ad))
* **storybook:** a página earshot com os 922 sons da 1.0.0 (task-022) ([2ec5ddb](https://github.com/sidartaveloso/storytype/commit/2ec5ddb6605a526ea045719de6cd91efaca5b9a9))
* **storybook:** a página Sounds como um SoundMap do catálogo (task-022) ([d69b6e0](https://github.com/sidartaveloso/storytype/commit/d69b6e00c4df8229668e0729c3430a94388ca1a9))
* **storybook:** introdução com a vitrine dos componentes (task-021) ([a6c62b3](https://github.com/sidartaveloso/storytype/commit/a6c62b3e6372545e754c1235a3b68192f2d2ae9a))
* **storybook:** o FlipBook em destaque na introdução (task-021) ([8e06d7c](https://github.com/sidartaveloso/storytype/commit/8e06d7cb284a9b74f7d95d08d54126c9ba0dca36))

# [0.5.0](https://github.com/sidartaveloso/storytype/compare/release-v0.4.0...release-v0.5.0) (2026-11-01)


### Bug Fixes

* **cli:** na pasta do componente, so renomeia os arquivos dele ([a53c2ca](https://github.com/sidartaveloso/storytype/commit/a53c2ca6fcd5b2320d04d30b5148042d1166a1d0))
* **components:** AlarmAudio so vibra depois de um gesto real (task-018) ([1acb576](https://github.com/sidartaveloso/storytype/commit/1acb5766419c9724a5f646d3cd81508af6e3b5c2))
* **components:** estilos BEM aninhados passam a ser aplicados ([79bd085](https://github.com/sidartaveloso/storytype/commit/79bd085c7ac6742a79a8666f42ea9063bb1bfb4d))


### Features

* **components:** painel de bandeja no @storytype/components (task-018) ([367afcf](https://github.com/sidartaveloso/storytype/commit/367afcfd0b484f86a3c046557003bdb3327114fe))

# [0.4.0](https://github.com/sidartaveloso/storytype/compare/v0.3.1...v0.4.0) (2026-09-10)


### Bug Fixes

* **ci:** deploy do site le as versoes do .tool-versions ([9d6be01](https://github.com/sidartaveloso/storytype/commit/9d6be016f7f2e16a7ada8862a708aac26d941b2a))
* **cli:** so trata como componente o que a arvore de UI confirma ([9d2fd17](https://github.com/sidartaveloso/storytype/commit/9d2fd17a3628c2f250f92cfa83d7ca8600e52a5a))
* **deps:** close the audit — overrides for transitive advisories, and old targets pinned to their major ([575af27](https://github.com/sidartaveloso/storytype/commit/575af278ca5d5c8a7dd7deda5f063fda32f5cacd))


### Features

* **cli:** autocomplete de shell derivado do proprio commander ([f83df68](https://github.com/sidartaveloso/storytype/commit/f83df68b2f55408fc281df24aeb9460e13da7223))
* **components:** print geometry utils and PrintSheet template (task-011) ([c79a6f8](https://github.com/sidartaveloso/storytype/commit/c79a6f81adfed3cb8af0b235d49161b9610ccd71))

## [0.3.1](https://github.com/sidartaveloso/storytype/compare/v0.3.0...v0.3.1) (2026-09-06)


### Bug Fixes

* **components:** importa o CSS compilado do Quasar, nao o sass fonte ([5f5723b](https://github.com/sidartaveloso/storytype/commit/5f5723b389ee24a610e4ff59a7d2acfd6bdad9b5))
* **deps:** atualiza o lockfile para o @storytype/cli@0.3.0 do release ([b9d85fa](https://github.com/sidartaveloso/storytype/commit/b9d85fae29e09b10a85efe16f6e1766f618f5a5a))
* **release:** lockfile deixa de ficar atras do alias a cada versao ([015c1d2](https://github.com/sidartaveloso/storytype/commit/015c1d2ec8e25f0f7f7043b3e7e6bc278f9808db)), closes [pnpm/pnpm#11513](https://github.com/pnpm/pnpm/issues/11513)

# [0.3.0](https://github.com/sidartaveloso/storytype/compare/v0.2.4...v0.3.0) (2026-09-06)


### Bug Fixes

* **cli:** rebuild and publish @storytype/cli@0.2.5 with analyzer fix ([fd19501](https://github.com/sidartaveloso/storytype/commit/fd195017c64b2652b813547a1c62483341d80189))
* **cli:** unifica deteccao de componentes e preserva historico do Git ([df2fe4b](https://github.com/sidartaveloso/storytype/commit/df2fe4b0266b5422b0c04cad77b4c183e7a8ea4b))
* **components:** contraste do CardAction e o portao passa a valer para ele ([4a9c75c](https://github.com/sidartaveloso/storytype/commit/4a9c75c0689fe9ba93f3ef8029fe275d8c4eb777)), closes [#757575](https://github.com/sidartaveloso/storytype/issues/757575) [#616161](https://github.com/sidartaveloso/storytype/issues/616161) [#26a69a](https://github.com/sidartaveloso/storytype/issues/26a69a) [#00796b](https://github.com/sidartaveloso/storytype/issues/00796b) [#616161](https://github.com/sidartaveloso/storytype/issues/616161) [#f5f5f5](https://github.com/sidartaveloso/storytype/issues/f5f5f5) [#2c3f91](https://github.com/sidartaveloso/storytype/issues/2c3f91) [#616161](https://github.com/sidartaveloso/storytype/issues/616161) [#00695c](https://github.com/sidartaveloso/storytype/issues/00695c) [#424242](https://github.com/sidartaveloso/storytype/issues/424242)
* **components:** mock do RadioList nao importa mais o vitest ([631bdaa](https://github.com/sidartaveloso/storytype/commit/631bdaa4903bb4ae3b1937150e54b657ca5aaa69)), closes [storybookjs/storybook#31400](https://github.com/storybookjs/storybook/issues/31400) [#31822](https://github.com/sidartaveloso/storytype/issues/31822)
* **components:** remove o pre-bundle de React do run de stories ([9b2f6fd](https://github.com/sidartaveloso/storytype/commit/9b2f6fd388583d895936445fe516b299491a61ad)), closes [storybookjs/storybook#33091](https://github.com/storybookjs/storybook/issues/33091) [#33789](https://github.com/sidartaveloso/storytype/issues/33789) [#34783](https://github.com/sidartaveloso/storytype/issues/34783) [#34304](https://github.com/sidartaveloso/storytype/issues/34304)
* **docs:** patch vitepress for Rolldown compat e melhora tasks 006/007 ([138100e](https://github.com/sidartaveloso/storytype/commit/138100ec9ee7ba880c6142403f3603258b409c8a))
* **tsconfig:** altera a resolução de módulo para 'bundler' ([98115fe](https://github.com/sidartaveloso/storytype/commit/98115fe3e7c4a1701ff8b90f8edb153322b168d3))


### Features

* adicionar suporte a monorepo nos comandos analyze e normalize ([90598d1](https://github.com/sidartaveloso/storytype/commit/90598d148ad0ef5f12135223b10acc8a4e9264ee))
* **cli:** reconhece nivel Atomic nos dois idiomas e gera no lugar certo ([5ff2aa9](https://github.com/sidartaveloso/storytype/commit/5ff2aa998612b7fc045d652647824f24e0fef019)), closes [#if](https://github.com/sidartaveloso/storytype/issues/if)
* **cli:** unifica deteccao em um modulo e promove componente sem pasta ([bdeb66c](https://github.com/sidartaveloso/storytype/commit/bdeb66cf395d3b487be6fb38532499aa2e236d71))
* **components:** Add components ([16c8a51](https://github.com/sidartaveloso/storytype/commit/16c8a516f60fdb9f9f3bb79ee969f16569ffd410))
* **components:** portao de a11y no caminho suportado, dentro do pnpm test ([2feae65](https://github.com/sidartaveloso/storytype/commit/2feae658c107dc4bdcb1aa4c23150eb876a104aa))
* replace ESLint with Biome, remove eslint-plugin package ([464edc8](https://github.com/sidartaveloso/storytype/commit/464edc85da87ec0e697275ea3b26d4807fa4e1dd))

## [0.2.4](https://github.com/sidartaveloso/storytype/compare/v0.2.3...v0.2.4) (2026-06-17)

### Bug Fixes

- **analyzer:** não contar arquivos auxiliares (.types, .mock, index) como componentes ([f69b4ce](https://github.com/sidartaveloso/storytype/commit/f69b4ce5e3e35bbcf8f93d2e091346dc5d827916))
- **ci:** use pnpm exec instead of npx for semantic-release ([a1dc575](https://github.com/sidartaveloso/storytype/commit/a1dc57516d6febed0921bb683d42a680868706bb))
- **normalize:** corrigir comportamento do comando para preservar nomes de diretórios e evitar renomeações indesejadas ([642d493](https://github.com/sidartaveloso/storytype/commit/642d493d624a8ff1e5f09476ca2e68dd6d3d29cf))
- **normalize:** preserve directory names, support monorepo structures ([fb287c3](https://github.com/sidartaveloso/storytype/commit/fb287c311a1db757e112ecb699f90150a58affbe)), closes [#004](https://github.com/sidartaveloso/storytype/issues/004)
- **turbo.json:** atualizar schema e ajustar entradas/saídas de tarefas de teste ([d91d78e](https://github.com/sidartaveloso/storytype/commit/d91d78e49d550c1c5649d19410a18632c1e2cbbc))

# Changelog

All notable changes to this project will be documented in this file.

This project uses [semantic-release](https://semantic-release.gitbook.io/) for automated versioning and changelog generation.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
