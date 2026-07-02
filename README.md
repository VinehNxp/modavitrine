# ModaVitrine

Loja virtual estática de moda criada como demonstração comercial para boutiques e lojas locais que atendem e fecham pedidos pelo WhatsApp.

## Recursos

- Página inicial com carrossel automático e controles manuais
- Catálogo renderizado a partir de dados, com filtros por coleção e categoria
- Ordenação por destaque, preço e nome
- Modal completo de produto com tamanho e quantidade
- Sacola persistente com alteração de quantidade, remoção, total e checkout pelo WhatsApp
- Favoritos persistentes e página exclusiva
- Seções de destaques, promoções e depoimentos
- Páginas separadas de história da marca e contato
- Formulário de ajuda por `mailto:` e atendimento por WhatsApp
- Painel administrativo demonstrativo com login
- CRUD de produtos, slides e depoimentos
- Gerenciamento de categorias, informações da loja, promoções e aparência
- Exportação e importação de backup em JSON
- Layout responsivo para celular, tablet e desktop

## Páginas

- `index.html`: vitrine, coleções, catálogo, destaques e promoções
- `sobre.html`: história, propósito e facilidades da marca
- `contato.html`: atendimento por WhatsApp e formulário de e-mail
- `favoritos.html`: seleção persistente de produtos favoritos
- `admin.html`: painel administrativo local

## Como executar

Não há processo de build ou dependências.

1. Abra `index.html` diretamente no navegador; ou
2. Abra a pasta `modavitrine` com a extensão Live Server.

Para uma experiência mais próxima de produção, prefira um servidor local. Por exemplo:

```powershell
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Painel administrativo

Acesse `admin.html`.

Senha demonstrativa:

```txt
admin123
```

O login é apenas uma simulação no navegador. Não representa proteção real.

## Dados e localStorage

`data.js` contém os dados iniciais. O painel salva uma cópia personalizada no `localStorage`, e todas as páginas públicas leem essa mesma cópia.

Chaves usadas:

- `modavitrine_store_data_v1`
- `modavitrine_cart_v1`
- `modavitrine_favorites_v1`

O botão de restauração no painel substitui os dados personalizados pelos dados iniciais. Também é possível exportar um backup JSON antes de restaurar.

## Checkout pelo WhatsApp

A sacola gera uma mensagem com:

- lista dos produtos
- tamanho escolhido
- quantidade
- preço unitário
- total do pedido

O número é configurável na seção **Loja** do painel. A confirmação de estoque, pagamento, entrega ou retirada acontece no atendimento.

## Limitações da versão estática

- Dados existem somente no navegador e dispositivo atuais
- Limpar os dados do navegador remove alterações, sacola e favoritos
- O login administrativo não é seguro
- Não existe controle real de estoque
- O formulário de contato depende do aplicativo de e-mail do dispositivo
- Não há pagamentos online, cálculo de frete ou gestão de pedidos
- Caminhos de imagem informados no painel precisam ser URLs públicas ou arquivos existentes no projeto

## Evolução para produção

Uma versão real precisa de:

- backend com autenticação e autorização
- banco de dados central
- armazenamento e otimização de imagens
- painel com contas e permissões
- estoque e pedidos transacionais
- integração de pagamento e frete
- políticas de privacidade, termos e adequação à LGPD
- logs, monitoramento, backups e testes automatizados
- domínio, HTTPS, CDN e processo de deploy
