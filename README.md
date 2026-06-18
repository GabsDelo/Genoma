# GENOMA

GENOMA e uma plataforma educacional para apoiar decisoes mais conscientes em jogos de loteria, com pagina de vendas, ebook em PDF, suporte e uma calculadora estrategica da Mega-Sena.

> Aviso: o GENOMA nao preve resultados, nao garante premios e nao oferece metodo infalivel. O projeto tem finalidade educacional e analitica.

## O que existe no projeto

- Landing page responsiva do GENOMA.
- Pagina de acesso ao ebook.
- Pagina de suporte.
- Calculadora educativa da Mega-Sena.
- Backend Node.js sem dependencias externas.
- API para leads, suporte, configuracao e geracao educativa de combinacoes.
- Tutoriais em texto para rodar localmente, publicar online e configurar checkout.

## Estrutura

```text
Genoma/
  genoma_site_app/
    assets/
    backend/
    css/
    data/
    html/
    js/
    tools/
    tutoriais/
    package.json
```

## Como rodar localmente

```powershell
cd Genoma\genoma_site_app
npm start
```

Depois acesse:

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

- `GET /` - pagina inicial.
- `GET /html/ebook.html` - acesso ao ebook.
- `GET /html/suporte.html` - suporte.
- `GET /html/app.html` - calculadora.
- `GET /api/status` - status do backend.
- `GET /api/config` - configuracao publica do produto.
- `POST /api/leads` - cadastro de interesse.
- `POST /api/support` - suporte.
- `POST /api/mega-sena/generate` - calculadora educativa.

## Colaboracao

Leia:

- [CONTRIBUTING.md](CONTRIBUTING.md)
- [SECURITY.md](SECURITY.md)
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)

## Licenca

Este projeto e proprietario. Veja [LICENSE](LICENSE).
