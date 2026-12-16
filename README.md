# GENOMA

**Caçador das Loterias. Ciência, análise e organização de critérios.**

O GENOMA é um projeto educacional em desenvolvimento. Hoje inclui páginas institucionais, suporte, uma calculadora heurística de combinações da Mega-Sena e uma API Node.js. O site não prevê sorteios, não aumenta a probabilidade matemática de uma aposta simples e não garante prêmios.

As referências de produto e identidade visual estão em `../documentos`. Elas descrevem telas conceituais e módulos futuros; telas de apresentação não significam que esses recursos já estejam implementados.

## Estado atual

- Painel inicial alinhado à direção visual das apresentações, preservando as páginas de início, e-book, suporte e calculadora.
- Menu lateral adaptável a uma gaveta de navegação em telas pequenas.
- Calculadora com validação de dezenas, jogos únicos e critérios claramente descritos como heurísticas.
- Frequências “quentes/frias” desabilitadas até existir integração com histórico oficial verificável.
- Backend com rotas de status, configuração, cadastro, suporte e geração de combinações.
- Arquivos públicos separados dos dados locais; o PDF do e-book fica fora da raiz pública e a entrega é bloqueada até haver autenticação e confirmação real de pagamento.
- Testes automatizados com `node:test`.

Checkout, autenticação, assinaturas, webhook, histórico oficial, banco de dados de produção e IA Luna ainda não estão implementados.

## Estrutura

```text
Genoma/genoma_site_app/
  backend/       servidor, regras da calculadora e armazenamento
  data/          dados locais privados, ignorados pelo Git
  private/       arquivos privados como o PDF do e-book, ignorados pelo Git
  public/        raiz HTTP
    assets/      imagens e identidade visual
    css/         estilos responsivos
    html/        páginas do site
    js/          scripts do navegador
  test/          testes da API e regras de negócio
  tools/         ferramentas auxiliares
  tutoriais/     guias de desenvolvimento e deploy
```

## Requisitos e inicialização

Requer Node.js 20 ou superior. Não há dependências npm externas.

No PowerShell:

```powershell
Set-Location 'E:\Projetos GitHub\Genoma\codigos\Genoma\genoma_site_app'
npm start
```

Abra `http://localhost:3000`. Para parar o servidor, pressione `Ctrl+C` no terminal.

## Verificação e testes

```powershell
npm run check
npm test
```

## Configuração

Copie `.env.example` para `.env` na raiz do checkout e preencha somente valores reais e apropriados ao ambiente. O Node.js puro deste protótipo não carrega `.env` automaticamente; no desenvolvimento local, defina as variáveis na sessão do PowerShell:

```powershell
$env:PORT = "3000"
$env:CORS_ORIGINS = "https://seudominio.com.br"
npm start
```

`CHECKOUT_URL` configura somente um link externo. Não processa pagamento, não recebe confirmação e não libera conteúdo. Nunca coloque segredos no frontend ou no GitHub.

## Páginas e API

| Método | Rota | Uso |
| --- | --- | --- |
| GET | `/` | Painel inicial |
| GET | `/html/app.html` | Calculadora educativa |
| GET | `/html/ebook.html` | Estado de acesso ao e-book |
| GET | `/html/suporte.html` | Formulário de suporte |
| GET | `/html/privacidade.html` | Aviso informativo do protótipo |
| GET | `/api/status` | Estado do servidor |
| GET | `/api/product` | Informações públicas do produto |
| GET | `/api/config` | Configuração pública do checkout |
| GET | `/api/ebook` | Retorna indisponível enquanto acesso pago não for implementado |
| POST | `/api/leads` | Cadastro de interesse com consentimento explícito |
| POST | `/api/support` | Mensagem de suporte |
| POST | `/api/mega-sena/generate` | Geração heurística de combinações |

Exemplo do gerador:

```json
{
  "games": 6,
  "strategy": "balanced",
  "fixedNumbers": [4, 11],
  "excludedNumbers": [1, 2, 3]
}
```

Estratégias atualmente disponíveis: `balanced` e `anti-popular`. `hot` e `cold` são recusadas até haver uma fonte histórica oficial integrada e validada. Mesmo com critérios, toda combinação simples tem a mesma probabilidade matemática.

## Segurança e privacidade

- `/public` é a única raiz servida por HTTP.
- `data/*.json`, `.env` e `private/*` não devem ser publicados.
- Há limites de requisição, validação de JSON e campos, rate limit básico, restrição de origem configurável e cabeçalhos de segurança.
- O armazenamento JSON serve somente para desenvolvimento de uma instância. Não oferece autenticação administrativa, transações multi-instância ou backup automático.
- O aviso de privacidade é informativo, não constitui parecer jurídico nem define base legal. Finalidade, retenção, solicitações dos titulares e política final precisam ser revisadas pelo responsável antes de coleta em produção.
- A remoção do PDF da pasta pública não o remove dos commits antigos do histórico Git. Como o repositório é público, avalie o risco de exposição do conteúdo histórico antes de disponibilizar o livro comercialmente.

## Antes de produção

1. Integrar uma plataforma de pagamento e validar webhooks com assinatura.
2. Criar autenticação segura, controle de acesso e entrega protegida do e-book.
3. Migrar o armazenamento para banco persistente, com backup e restauração testados.
4. Configurar domínio, HTTPS, origem CORS, logs, monitoramento e limites de hospedagem.
5. Revisar segurança, privacidade, termos, suporte e obrigações aplicáveis.
6. Integrar fonte oficial de resultados e documentar atualização, proveniência e validação.

## Contribuição

Consulte [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) e [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). O repositório é público; nunca inclua dados pessoais ou credenciais em commits.
