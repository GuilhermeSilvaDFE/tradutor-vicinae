import { Action, ActionPanel, Color, List } from "@vicinae/api";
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
  const preview = input.length > 54 ? `${input.slice(0, 51)}…` : input;
  const quotedInput = input.split("\n").map((line) => `> ${line || " "}`).join("\n");
  const badge = status === "loading"
    ? { text: "Traduzindo", color: Color.Blue }
    : status === "error"
      ? { text: "Falha", color: Color.Red }
      : translated
        ? { text: "Pronto", color: Color.Green }
        : { text: "Aguardando texto", color: Color.SecondaryText };
  const resultMarkdown = input
    ? status === "loading"
      ? `# Preparando tradução\n\nO resultado aparecerá aqui em instantes.\n\n---\n\n**Texto enviado**\n\n${quotedInput}`
      : status === "error"
        ? `# Tradução não disponível\n\n${translated}\n\n---\n\n**Texto enviado**\n\n${quotedInput}`
        : `# Tradução\n\n**${targetName}**\n\n${translated}\n\n---\n\n**Texto original**\n\n${quotedInput}`
    : "# Sua tradução\n\nDigite ou cole o texto na busca. O resultado aparece aqui, ao lado.";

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
        subtitle={preview || "Escreva na busca para começar"}
        accessories={[{ tag: { value: badge.text, color: badge.color } }]}
        detail={
          <List.Item.Detail
            markdown={resultMarkdown}
            metadata={
              <List.Item.Detail.Metadata>
                <List.Item.Detail.Metadata.Label title="De" text={sourceName} />
                <List.Item.Detail.Metadata.Label title="Para" text={targetName} />
                {input && <List.Item.Detail.Metadata.Label title="Caracteres" text={String(input.length)} />}
              </List.Item.Detail.Metadata>
            }
          />
        }
        actions={
          <ActionPanel>
            {translated && status === "idle" && (
              <Action.CopyToClipboard
                title="Copiar tradução"
                content={translated}
                shortcut={{ modifiers: ["ctrl"], key: "c" }}
              />
            )}
            {input && (
              <Action.CopyToClipboard title="Copiar texto original" content={input} />
            )}
            {source !== "autodetect" && (
              <Action
                title="Inverter idiomas"
                onAction={() => {
                  setSource(target);
                  setTarget(source);
                }}
              />
            )}
          </ActionPanel>
        }
      />
    </List>
  );
}
