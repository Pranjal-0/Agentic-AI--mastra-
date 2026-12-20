
import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";
import { personalAssistantInstructions } from "./instructions";
import { weatherTool } from "../tools/weather-tools";
import { saveTool } from "../tools/save-note-toll";
const memory = new Memory({
  storage: new LibSQLStore({
    id: "mastra-storage",
    url: "file:./mastra.db",
  }),
});

export const personalAssistant = new Agent({
  id: "personal-assistant",
  name: "Personal Assistant",

  instructions: personalAssistantInstructions,

  model: "groq/openai/gpt-oss-20b",

  memory,

  tools:{
    getweather:weatherTool,
    saveNote:saveTool
  }
});
