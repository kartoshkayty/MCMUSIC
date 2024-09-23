import { Client as CustomClient } from "../Client";

declare module "discord.js" {
  interface AutocompleteInteraction {
    client: CustomClient;
  }
}
