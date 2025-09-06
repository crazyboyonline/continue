import { LLMOptions } from "../../index.js";
import OpenAI from "./OpenAI.js";

/**
 * Microchip Chatbot connector
 * Assumes an OpenAI-compatible API hosted by Microchip/MPLAB
 */
class Microchip extends OpenAI {
  static providerName = "microchip";
  static defaultOptions: Partial<LLMOptions> = {
    apiBase: "https://api.microchip.com/openai/v1/",
  };

  protected _convertModelName(model: string): string {
    // Pass-through by default; adjust if Microchip exposes aliased models
    return model;
  }
}

export default Microchip;

