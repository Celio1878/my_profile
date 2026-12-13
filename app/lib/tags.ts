import type { SupportedLocale } from "~/i18n";

const PT_BR_TAGS: Record<string, string> = {
  AI: "IA",
  Accessibility: "Acessibilidade",
  Agents: "Agentes",
  Algorithms: "Algoritmos",
  Architecture: "Arquitetura",
  "Augmented Reality": "Realidade Aumentada",
  Automation: "Automação",
  Cloud: "Nuvem",
  "Cloud Architecture": "Arquitetura em Nuvem",
  "Computer Vision": "Visão Computacional",
  "Content Intelligence": "Inteligência de Conteúdo",
  "Creator Economy": "Economia Criativa",
  "Data Engineering": "Engenharia de Dados",
  "Data Science": "Ciência de Dados",
  "Developer Tooling": "Ferramentas Dev",
  "Edge AI": "IA na Borda",
  "Editorial Critic": "Crítico Editorial",
  "Image Processing": "Processamento de Imagem",
  Leadership: "Liderança",
  "Local AI": "IA Local",
  "Local-First": "Local-First",
  Logistics: "Logística",
  "Multimodal AI": "IA Multimodal",
  "Multimodal OCR": "OCR Multimodal",
  "Neural TTS": "TTS Neural",
  "Open Source": "Código Aberto",
  Privacy: "Privacidade",
  "Quantum Computing": "Computação Quântica",
  Security: "Segurança",
  "Voice AI": "IA de Voz",
};

/** Localize descriptive topic tags while keeping canonical filter slugs intact. */
export function translateTag(tag: string, locale: SupportedLocale): string {
  if (locale === "pt-BR") {
    return PT_BR_TAGS[tag] ?? tag;
  }
  return tag;
}
