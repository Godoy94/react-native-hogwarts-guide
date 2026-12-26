# Guia de Hogwarts — React Native (Expo)

Guia mobile do universo **Harry Potter** feito com **React Native + Expo (SDK 58) + TypeScript**. Explore os personagens da [Harry Potter API](https://hp-api.onrender.com/) (API pública e sem chave) **por casa** — Grifinória, Sonserina, Corvinal e Lufa-Lufa —, filtre estudantes e professores, consulte a ficha completa de cada bruxo, navegue pelo **grimório de feitiços** e salve **favoritos** no aparelho com AsyncStorage. Funciona em **iOS, Android e Web** (react-native-web), sem backend nem segredos.

[![CI](https://github.com/Godoy94/react-native-hogwarts-guide/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/react-native-hogwarts-guide/actions/workflows/ci.yml)

<p align="center">
  <img src="docs/screenshot.png" alt="Personagens de Hogwarts com seleção de casas" width="300" />
</p>

## Funcionalidades

- **Casas de Hogwarts**: cartões de Grifinória 🦁, Sonserina 🐍, Corvinal 🦅 e Lufa-Lufa 🦡 com a contagem de personagens; toque para filtrar.
- **Busca** por nome, apelido ou ator/atriz, tolerante a acentos e maiúsculas.
- **Filtros** por casa (incluindo "Sem casa") e por papel: todos, estudantes ou professores.
- **Ficha do personagem**: casa, papel, situação (vivo/falecido), espécie, gênero, nascimento, ancestralidade, olhos, cabelo, patrono, varinha (madeira, núcleo e comprimento) e intérprete, além dos apelidos.
- **Avatares com iniciais** nas cores da casa quando a API não tem foto do personagem.
- **Grimório de feitiços**: lista agrupada por letra, busca por nome ou efeito e favoritos.
- **Favoritos** de personagens e feitiços salvos no AsyncStorage (Zustand `persist`), com filtro por tipo, remoção individual e limpeza com confirmação.
- **Estados de carregamento, erro com "Tentar novamente" e vazio**.
- **Visual escuro em tons de roxo e dourado**, pensado primeiro para celular, com rótulos de acessibilidade.

> Os efeitos dos feitiços e alguns dados vêm da API em inglês; toda a interface, casas e rótulos estão em português.

## Stack

- Expo SDK 58, React Native 0.89, React 19, TypeScript (strict)
- Expo Router (navegação baseada em arquivos)
- Zustand + `@react-native-async-storage/async-storage`
- react-native-web (execução no navegador)
- Jest (`jest-expo`) + `@testing-library/react-native`
- ESLint (`eslint-config-expo`)
- GitHub Actions (lint, type check, testes e export web) em Node 22

## Estrutura de pastas

```
src/
├── app/          # Rotas (Expo Router): personagens, grimório, favoritos e ficha
├── components/   # Cards, avatar, abas, busca, botões, chips e estados
├── services/     # Cliente HTTP e serviço da Harry Potter API
├── store/        # Favoritos persistidos no AsyncStorage
├── hooks/        # useAsync, useHydrated
├── utils/        # Traduções, filtros, agrupamento e formatação
├── theme/        # Paleta e cores das casas
├── types/        # Tipos do domínio
└── __tests__/    # Testes das telas
```

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm install
npx expo start
```

Depois:

- **Expo Go (celular)**: instale o app **Expo Go**, escaneie o QR code exibido no terminal (celular e computador na mesma rede).
- **Emulador**: pressione `a` (Android) ou `i` (iOS, somente macOS).
- **Navegador**: pressione `w` ou rode `npm run web`.

### Scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Jest (jest-expo + Testing Library)
npm run build:web   # expo export --platform web (gera dist/)
```

## API

- `https://hp-api.onrender.com/api/characters` — todos os personagens.
- `https://hp-api.onrender.com/api/character/{id}` — ficha de um personagem.
- `https://hp-api.onrender.com/api/spells` — grimório de feitiços.

> A API fica hospedada em um plano gratuito e pode levar alguns segundos para responder na primeira chamada.

## Licença

Projeto de portfólio, uso livre para estudo. Harry Potter é marca de seus respectivos detentores.
