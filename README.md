# GENOMA

**A inteligencia por tras das decisoes.**

GENOMA e uma plataforma educacional voltada para pensamento estrategico, uso consciente de tecnologia e organizacao de criterios em jogos de loteria. O projeto reune uma pagina de apresentacao, ebook em PDF, area de suporte, calculadora educativa da Mega-Sena e backend Node.js.

> Aviso importante: o GENOMA nao preve sorteios, nao garante premios e nao oferece metodo infalivel. Todo o conteudo tem finalidade educacional, analitica e responsavel.

## Status do projeto

Em desenvolvimento ativo.

Versao atual:

- site responsivo;
- ebook integrado;
- calculadora educativa;
- suporte via formulario;
- configuracao de checkout por variavel de ambiente;
- tutoriais de execucao, deploy e API.

## Recursos

- **Pagina inicial** com apresentacao do GENOMA e chamada para compra.
- **Ebook em PDF** acessivel pelo navegador.
- **Calculadora estrategica** com filtros educativos para gerar combinacoes.
- **Suporte** com registro local de mensagens.
- **Backend Node.js** sem dependencia externa.
- **Tutoriais** para rodar localmente, publicar online e configurar checkout.
- **Politicas de colaboracao e seguranca** para manter o projeto organizado.

## Tecnologias

- HTML
- CSS
- JavaScript
- Node.js
- PDF gerado com Python/ReportLab

## Estrutura

```text
Genoma/
  genoma_site_app/
    assets/       imagens, logo e ebook
    backend/      servidor Node.js
    css/          estilos do site
    data/         arquivos locais de runtime
    html/         paginas do site
    js/           scripts do frontend
    tools/        ferramentas auxiliares
    tutoriais/    guias em texto
    package.json
```

## Rodar localmente

```powershell
cd Genoma\genoma_site_app
npm start
```

Acesse:

```text
http://127.0.0.1:3000
```

## Configurar checkout

O botao de compra usa a variavel de ambiente `CHECKOUT_URL`.

```powershell
$env:CHECKOUT_URL="https://seu-link-de-checkout.com"
npm start
```

Sem essa variavel, o botao fica em modo de espera.

## Rotas principais

| Metodo | Rota | Descricao |
| --- | --- | --- |
| GET | `/` | Pagina inicial |
| GET | `/html/ebook.html` | Acesso ao ebook |
| GET | `/html/suporte.html` | Pagina de suporte |
| GET | `/html/app.html` | Calculadora |
| GET | `/api/status` | Status do backend |
| GET | `/api/config` | Configuracao publica |
| POST | `/api/leads` | Cadastro de interesse |
| POST | `/api/support` | Mensagens de suporte |
| POST | `/api/mega-sena/generate` | Geracao educativa de combinacoes |

## Exemplo da API da calculadora

```json
{
  "games": 6,
  "strategy": "balanced",
  "fixedNumbers": [4, 11],
  "excludedNumbers": [1, 2, 3]
}
```

Estrategias disponiveis:

- `balanced`
- `anti-popular`
- `hot`
- `cold`

## Deploy online

Para deixar o projeto disponivel para terceiros, use uma hospedagem com suporte a Node.js.

Opcoes recomendadas:

- Render
- Railway
- VPS Ubuntu
- Hostinger com Node.js

Variaveis de ambiente recomendadas:

```text
PORT=3000
NODE_ENV=production
CHECKOUT_URL=https://seu-link-de-checkout.com
```

## Proximos passos

- Criar autenticacao de usuarios.
- Integrar banco de dados real.
- Integrar webhook da plataforma de pagamento.
- Proteger ebook e calculadora apenas para usuarios pagantes.
- Criar painel administrativo para leads e suporte.

## Colaboracao

Leia antes de contribuir:

- [CONTRIBUTING.md](CONTRIBUTING.md)
- [SECURITY.md](SECURITY.md)
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)

## Seguranca

Nao publique:

- `.env`
- senhas
- tokens
- chaves de API
- dados reais de leads
- mensagens reais de suporte

## Licenca

Este projeto e proprietario. Veja [LICENSE](LICENSE).
