# Referências do GENOMA e estado de implementação

Análise das referências guardadas em `E:\Projetos GitHub\Genoma\documentos`, em dezembro de 2026. As apresentações descrevem conceitos de produto, não um sistema já construído. O mapa abaixo separa direção aprovada de disponibilidade real.

## Materiais analisados

| Material | Conteúdo considerado | Aplicação no código |
| --- | --- | --- |
| `GENOMA_Apresentacao_Completa_Refinada_24_Slides.pptx` | Identidade “Caçador das Loterias”, painel inicial, navegação, Mega-Sena, usuário/planos, módulos, suporte, privacidade, transparência e sequência de entrega | Referência principal de produto e hierarquia de navegação; o painel conceitual foi usado como direção, não como compromisso de módulos não existentes |
| `GENOMA_Apresentacao_Visual_19_Slides.pptx` | Telas conceituais, menu lateral, calculadora, resultados, relatórios e módulos futuros | Confirma a estrutura por módulos e os avisos de que as telas não são uma versão funcional |
| `luna.jpeg` | Screenshot de dashboard azul-escuro, menu vertical, módulos de análise, Luna e status | Usada apenas como referência de composição e hierarquia; não é embutida como interface final e seus indicadores não são apresentados como fatos |
| `WhatsApp Image 2026-12-03 at 22.41.28.jpeg` | Mapa visual dos doze módulos e Luna como núcleo | Referência para nomes e planejamento; não implica que IA, predição, banco universal ou auditoria existam |

## Interface e escopo implementado

| Área | Referência | Implementado | Situação |
| --- | --- | --- | --- |
| Identidade e navegação | Genoma, Caçador das Loterias, navegação lateral e páginas separadas | Painel lateral, estado atual dos recursos e links para início, calculadora, ebook, suporte e privacidade | Concluído para a camada de interface |
| Início | Resumo, atalhos e assistente | Painel Luna construído em HTML/CSS, atalhos funcionais e cartões API/checkout com estado consultado no backend | Parcial |
| Calculadora | Mega-Sena, filtros e montagem | Geração de combinações, validação de dezenas e critérios heurísticos explícitos | Parcial; sem histórico oficial |
| Frequências / histórico | Frequências e resultados com fonte | Nenhuma fonte de resultados integrada; estratégias hot/cold indisponíveis | Pendente, sem dados inventados |
| Ebook e planos | Cadastro, preço, assinatura e acesso | Página de estado; arquivo privado e rota respondendo indisponível | Pendente autenticação, pagamento e webhook |
| Suporte | Ajuda e contato | Formulário grava no JSON local do servidor | Parcial; sem painel/e-mail e requer armazenamento de produção |
| Luna / IA | Coordenação e explicações | Aviso de que a assistente ainda não foi integrada | Pendente |
| Mobile e acessibilidade | Telas responsivas, navegação e leitura | Menu drawer, layouts adaptáveis, controles de toque e estados de foco | Implementado no CSS; validação visual final dos breakpoints é necessária |

## Auditoria técnica e riscos residuais

- Conteúdo público servido somente de `public`; `data` e `private` não são expostos por rotas estáticas.
- Foram adicionados cabeçalhos HTTP, limites de corpo, validação de campos, consentimento explícito, CORS configurável e rate limiting em memória.
- Rate limiting em memória é apenas proteção básica para uma instância. Um serviço publicado precisa de proxy/IP corretamente confiável e limite distribuído ou proteção do provedor.
- O armazenamento JSON é local e não atende a múltiplas instâncias, painel administrativo ou backups. Não foi migrado para banco para não alterar dados sem plano de backup.
- O PDF esteve em um caminho rastreado no histórico Git anterior. Movê-lo para fora de `public` não apaga cópias em commits passados; avaliar remoção de histórico e política de acesso antes da venda.
- O aviso de privacidade é informativo e requer validação do responsável/jurídica antes de coletar dados em produção.
- Checkout externo não confirma compra. A rota de ebook permanece fechada; não há autenticação nem entrega comercial concluída.

## Validação

Comandos executados durante esta etapa:

```text
npm run check
npm test
```

Os testes cobrem geração, filtros, validações, rotas, headers, traversal, arquivos privados, consentimento e limite de payload. O teste visual manual em viewport desktop/mobile deve ser concluído antes do deploy.
