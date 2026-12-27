# Comparativo de locadoras

Página para comparar preços de aluguel de carros, com cadastro, login, recuperação de senha e aprovação por um administrador.

- `index.html` e `app.js`: telas e gráficos.
- `config.js`: endereço e chave pública do Supabase.
- `supabase/acesso_com_aprovacao.sql`: tabelas e regras de acesso do banco.
- `vendor/`: bibliotecas de login (supabase-js) e de PDF (jsPDF).

Este repositório não guarda preços nem dados de pessoas. Tudo isso fica no Supabase e só é entregue a quem foi aprovado.
