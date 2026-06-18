# Contributing

Obrigado por colaborar com o GENOMA.

## Fluxo recomendado

1. Crie uma branch para cada mudanca.
2. Faca commits pequenos e claros.
3. Teste localmente antes de enviar.
4. Abra um pull request explicando o que mudou.

## Rodar localmente

```powershell
cd Genoma\genoma_site_app
npm start
```

## Antes de abrir PR

Verifique:

- a pagina inicial abre em `http://127.0.0.1:3000`;
- `GET /api/status` retorna `ok: true`;
- o texto nao promete ganho ou resultado garantido;
- dados pessoais nao foram commitados;
- `.env` nao foi commitado.

## Padrao de texto

Use linguagem responsavel:

- permitido: educacional, analise, criterio, consciencia, apoio estrategico;
- evitar: garantia, previsao, acerte a sena, lucro certo, metodo infalivel.

## Estrutura das mudancas

- HTML em `Genoma/genoma_site_app/html`.
- CSS em `Genoma/genoma_site_app/css`.
- JavaScript em `Genoma/genoma_site_app/js`.
- Backend em `Genoma/genoma_site_app/backend`.
- Tutoriais em `Genoma/genoma_site_app/tutoriais`.
