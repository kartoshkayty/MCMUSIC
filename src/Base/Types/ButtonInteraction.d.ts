import { Client as CustomClient } from "../Client";

declare module "discord.js" {
  interface ButtonInteraction {
    client: CustomClient;
    member: GuildMember;
    guild: Guild;
  }
}
