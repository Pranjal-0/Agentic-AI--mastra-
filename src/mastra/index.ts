
import "dotenv/config";

import { Mastra } from "@mastra/core";
import { MastraCompositeStore } from "@mastra/core/storage";

import { personalAssistant } from "./agents/personal-assistance";

import { DuckDBStore } from "@mastra/duckdb";
import { LibSQLStore } from "@mastra/libsql";
import { MastraStorageExporter, Observability } from "@mastra/observability";

// Initialize DuckDB observability storage
const observabilityStore = await new DuckDBStore().getStore("observability");

export const mastra = new Mastra({
  storage: new MastraCompositeStore({
    id: "composite-storage",

    // Default storage: LibSQL
    default: new LibSQLStore({
      id: "mastra-storage",
      url: "file:./mastra.db",
    }),

    // Dedicated storage for observability
    domains: {
      observability: observabilityStore,
    },
  }),
  observability : new Observability({
  configs : {
    default: {
      serviceName: 'agentic-ai-crash-course',
      exporters: [
        new MastraStorageExporter(), 
      ],
    },
  },
}),
  agents: {
    personalAssistant,
  },
});
