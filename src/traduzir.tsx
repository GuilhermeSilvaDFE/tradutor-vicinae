import { Action, ActionPanel, List } from "@vicinae/api";
import { useEffect, useState } from "react";

const languages = [
  ["Detectar idioma", "autodetect"],
  ["Português", "pt"],
  ["Inglês", "en"],
  ["Espanhol", "es"],
  ["Francês", "fr"],
  ["Alemão", "de"],
  ["Italiano", "it"],
  ["Japonês", "ja"],
  ["Coreano", "ko"],
  ["Chinês", "zh"],
  ["Russo", "ru"]
] as const;

export default function TranslateCommand() {
  const [text, setText] = useState("");
  const [source, setSource] = useState("autodetect");
  const [target, setTarget] = useState("pt");
  const [translated, setTranslated] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const sourceName = languages.find(([, code]) => code === source)?.[0] ?? source;
  const targetName = languages.find(([, code]) => code === target)?.[0] ?? target;

  useEffect(() => {
    const input = text.trim();
    if (!input) {
      setTranslated("");
      setStatus("idle");
      return;
    }

    let cancelled = false;
    setStatus("loading");
    const timer = setTimeout(async () => {
      try {
        const query = new URLSearchParams({ q: input, langpair: `${source}|${target}` });
        const response = await fetch(`https://api.mymemory.translated.net/get?${query}`);
        if (!response.ok) throw new Error("Falha no serviço de tradução");
        const payload = (await response.json()) as {
          responseStatus: number;
          responseData?: { translatedText?: string };
          responseDetails?: string;
        };
        if (payload.responseStatus !== 200 || !payload.responseData?.translatedText) {
          throw new Error(payload.responseDetails || "Não foi possível traduzir.");
        }
        if (!cancelled) {
          setTranslated(payload.responseData.translatedText);
          setStatus("idle");
        }
      } catch {
        if (!cancelled) {
          setTranslated("Não foi possível traduzir. Verifique sua conexão e tente novamente.");
          setStatus("error");
        }
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text, source, target]);

  const input = text.trim();
  const result = !input
    ? "Escreva ou cole um texto na busca. O resultado vai aparecer aqui."
    : status === "loading"
      ? "Traduzindo…"
      : translated;
  const preview = input.length > 54 ? `${input.slice(0, 51)}…` : input;
  const resultMarkdown = input
    ? `# ${status === "loading" ? "Traduzindo" : status === "error" ? "Tradução indisponível" : "Tradução"}\n\n${status === "loading" ? "Aguarde enquanto o resultado é preparado." : translated}\n\n---\n\n**Texto original**\n\n> ${input.replaceAll("\n", "\n> ")}`
    : `# Tradução\n\n${result}`;

  return (
    <List
      isShowingDetail
      isLoading={status === "loading"}
      searchText={text}
      onSearchTextChange={setText}
      searchBarPlaceholder="Digite o texto para traduzir…"
      searchBarAccessory={
        <>
          <List.Dropdown tooltip="Idioma de origem" value={source} onChange={setSource}>
            {languages.map(([name, code]) => (
              <List.Dropdown.Item key={code} title={`De: ${name}`} value={code} />
            ))}
          </List.Dropdown>
          <List.Dropdown tooltip="Idioma de destino" value={target} onChange={setTarget}>
            {languages.filter(([, code]) => code !== "autodetect").map(([name, code]) => (
              <List.Dropdown.Item key={code} title={`Para: ${name}`} value={code} />
            ))}
          </List.Dropdown>
        </>
      }
    >
      <List.Item
        title={`${sourceName} → ${targetName}`}
        subtitle={preview || "Digite acima para começar"}
        detail={
          <List.Item.Detail
            markdown={resultMarkdown}
            metadata={
              <List.Item.Detail.Metadata>
                <List.Item.Detail.Metadata.Label title="De" text={sourceName} />
                <List.Item.Detail.Metadata.Label title="Para" text={targetName} />
              </List.Item.Detail.Metadata>
            }
          />
        }
        actions={
          <ActionPanel>
            <Action.CopyToClipboard
              title="Copiar tradução"
              content={translated}
              shortcut={{ modifiers: ["ctrl"], key: "c" }}
            />
          </ActionPanel>
        }
      />
    </List>
  );
}
