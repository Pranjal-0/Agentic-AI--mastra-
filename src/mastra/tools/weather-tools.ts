
import { createTool } from "@mastra/core/tools";
import { z } from "zod";

// Weather condition converter
function weatherCodeToCondition(code: number): string {
  if (code === 0) return "Clear";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  if (code <= 99) return "Thunderstorm";

  return "Unknown";
}

// Geocoding API response schema
const geoSchema = z.object({
  results: z.array(
    z.object({
      name: z.string(),
      latitude: z.number(),
      longitude: z.number(),
    })
  ).optional(),
});

// Weather API response schema
const weatherSchema = z.object({
  current: z.object({
    temperature_2m: z.number(),
    weather_code: z.number(),
  }),
});

// Weather tool
export const weatherTool = createTool({
  id: "get-weather",

  description:
    "Get current weather for a city, including temperature and condition",

  inputSchema: z.object({
    city: z.string().describe("City name, e.g. Bhopal, London, Tokyo"),
  }),

  outputSchema: z.object({
    city: z.string(),
    temperature: z.number(),
    condition: z.string(),
    error: z.string().optional(),
  }),

  execute: async ({ city }) => {
    try {
      // Geocoding request
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
      );

      if (!geoResponse.ok) {
        throw new Error("Could not lookup the city");
      }

      const geoJson: unknown = await geoResponse.json();

      // Validate geocoding response
      const geoData = geoSchema.parse(geoJson);

      const location = geoData.results?.[0];

      if (!location) {
        throw new Error("City not found");
      }

      // Weather request
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,weather_code`
      );

      if (!weatherResponse.ok) {
        throw new Error("Weather API request failed");
      }

      const weatherJson: unknown = await weatherResponse.json();

      // Validate weather response
      const weatherData = weatherSchema.parse(weatherJson);

      const current = weatherData.current;

      return {
        city: location.name,
        temperature: current.temperature_2m,
        condition: weatherCodeToCondition(current.weather_code),
      };

    } catch (error) {
      return {
        city,
        temperature: 0,
        condition: "Unavailable",
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch weather",
      };
    }
  },
});
