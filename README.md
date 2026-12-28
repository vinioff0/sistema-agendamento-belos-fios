# Belos Fios: prévia do agendamento

Demonstração navegável, sem banco de dados e sem login. Nada é enviado de verdade.

- `/` página do salão
- `/agendar` fluxo da cliente
- `/painel` visão da dona

```bash
npm install
npm run dev     # http://localhost:3000
npm test
npm run lint
npm run build
```

## Onde mexer

- **Serviços, preços, equipe, horários e agenda de exemplo:** `data/salao.ts`
- **Logo:** salve como `public/logo.png` (quadrada, fundo transparente) e publique de novo. O site, as telas internas e a imagem de compartilhamento passam a usá-la.
- **Regras da agenda:** `lib/regras.ts` (só cálculo, coberto por testes)
- **Leitura e gravação:** `lib/agenda.ts`. Para usar Supabase, reescreva as funções exportadas mantendo as assinaturas. A regra de não sobrepor atendimentos também precisa existir no banco.

Os agendamentos ficam no navegador de cada pessoa: o que alguém marca em um celular não aparece em outro.

## Publicar na Vercel

1. Crie um repositório no GitHub e envie esta pasta.
2. Em vercel.com, **Add New > Project**, importe o repositório e clique em **Deploy**. Não há variáveis de ambiente.
3. Envie pelo WhatsApp o link de **produção** (`nome-do-projeto.vercel.app`). Links de preview podem pedir login.
