import { Client as CustomClient } from "../Client";

declare module "discord.js" {
  interface ModalSubmitInteraction {
    client: CustomClient;
    member: GuildMember;
    guild: Guild;
  }
}
