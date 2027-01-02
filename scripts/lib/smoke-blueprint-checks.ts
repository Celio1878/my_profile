export interface BlueprintSmokeCheck {
  name: string;
  path: string;
  status: number;
  includes: string[];
}

export const LATEST_BLUEPRINT_SMOKE_CHECKS: BlueprintSmokeCheck[] = [
  {
    name: "SwanGo v2.1 & Brazilian Tax Reform blueprint renders cleanly",
    path: "/blog/swango-v2-1-brazilian-tax-reform-cbs-sync-aes-gcm-vault",
    status: 200,
    includes: ["apuracao-cbs", "swango.backup.v2", "NT 2025.002-RTC"],
  },
  {
    name: "Portuguese SwanGo v2.1 & Tax Reform blueprint renders cleanly",
    path: "/pt/blog/swango-v2-1-brazilian-tax-reform-cbs-sync-aes-gcm-vault",
    status: 200,
    includes: ['<html lang="pt-BR"', "apuracao-cbs", "swango.backup.v2", "NT 2025.002-RTC"],
  },
  {
    name: "SpeakOn Studio Bento & storage hygiene blueprint renders cleanly",
    path: "/blog/speakon-studio-bento-adaptive-story-engine-storage-hygiene",
    status: 200,
    includes: ["X-SpeakOn-Fallback", "audio_retention_days", "alembic_helpers.py"],
  },
  {
    name: "Portuguese SpeakOn Studio Bento & storage hygiene blueprint renders cleanly",
    path: "/pt/blog/speakon-studio-bento-adaptive-story-engine-storage-hygiene",
    status: 200,
    includes: [
      '<html lang="pt-BR"',
      "X-SpeakOn-Fallback",
      "audio_retention_days",
      "alembic_helpers.py",
    ],
  },
  {
    name: "RagOn v2 dynamic workbench & eval suite blueprint renders cleanly",
    path: "/blog/ragon-v2-dynamic-air-gapped-rag-workbench-eval-suite",
    status: 200,
    includes: ["RagStudioWorkbench", "runRagEvalSuite", "createZipBlob"],
  },
  {
    name: "Portuguese RagOn v2 dynamic workbench blueprint renders cleanly",
    path: "/pt/blog/ragon-v2-dynamic-air-gapped-rag-workbench-eval-suite",
    status: 200,
    includes: ['<html lang="pt-BR"', "RagStudioWorkbench", "runRagEvalSuite", "createZipBlob"],
  },
];
