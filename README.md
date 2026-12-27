# Tradutor para Vicinae

Extensão do [Vicinae](https://vicinae.com/) para traduzir texto sem sair do launcher. O texto de entrada fica na busca e a tradução aparece no painel lateral.

## Recursos

- Tradução automática após uma pausa de 500 ms na digitação.
- Detecção automática do idioma de origem ou seleção manual.
- Idioma de destino selecionável: português, inglês, espanhol, francês, alemão, italiano, japonês, coreano, chinês ou russo.
- Ação para copiar o resultado.
- Traduções fornecidas pelo serviço MyMemory, sem chave de API.

O serviço precisa de conexão com a internet e pode aplicar limites de uso. O texto digitado é enviado ao MyMemory para tradução. A qualidade e a disponibilidade dependem desse serviço externo.

## Instalação no Vicinae

Com Node.js 20 ou superior e npm instalados:

```sh
git clone <URL-DO-REPOSITORIO>
cd tradutor-vicinae
npm install
npm run build
```

O comando `vici build` compila a extensão e a instala em `~/.local/share/vicinae/extensions/tradutor`. Se ela não aparecer imediatamente, reinicie o Vicinae. Procure por **Traduzir texto** para abrir.

## Uso

1. Abra **Traduzir texto** no Vicinae.
2. Digite ou cole o texto no campo de busca.
3. Ajuste os seletores **De** e **Para** na barra de busca. A origem começa em detecção automática e o destino em português.
4. Leia a tradução no painel lateral. Use **Copiar tradução** no painel de ações para copiá-la.

## Desenvolvimento

```sh
npm install
npm run dev
```

O modo de desenvolvimento compila e recarrega a extensão no Vicinae enquanto os arquivos mudam. Para gerar e instalar a versão final, use `npm run build`.

## Estrutura

```text
assets/icon.svg       Ícone da extensão
src/traduzir.tsx      Interface e integração de tradução
package.json          Manifesto Vicinae e scripts npm
tsconfig.json         Configuração TypeScript
```

## Serviço de tradução

A extensão consulta o endpoint público `https://api.mymemory.translated.net/get`, enviando o texto e o par de idiomas como parâmetros. Não é necessário configurar credenciais. Consulte os termos e limites atuais do MyMemory antes de uso intensivo.

## Licença

MIT. Consulte [LICENSE](LICENSE).
